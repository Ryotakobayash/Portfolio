/**
 * GA4 への接続を使い回し、待ち時間の上限と処理ごとの計測を加える。
 * GA4 や Vercel がない環境でもテストできるよう、接続方法は呼び出し側から受け取る。
 */

export interface Ga4Connection<Request, Response> {
    /** アクセストークンを用意する（有効なトークンがあれば通信しない） */
    authorize(): Promise<unknown>;
    report(request: Request, timeoutMs: number): Promise<Response>;
    close(): Promise<unknown>;
}

type Stage = 'connect' | 'auth' | 'report';

export interface Ga4Log {
    event: 'ga4_report';
    report: string;
    result: 'ok' | 'timeout' | 'error';
    /** 失敗したときに実行していた処理 */
    failedStage?: Stage;
    /** 使い回した接続かどうか */
    reused: boolean;
    totalMs: number;
    /** 処理ごとの時間。途中で失敗した処理は、失敗するまでの時間 */
    stageMs: Partial<Record<Stage, number>>;
}

interface RunnerOptions<Request, Response> {
    connect: () => Promise<Ga4Connection<Request, Response>>;
    log: (entry: Ga4Log) => void;
    timeoutMs?: number;
}

/** 接続・認証・問い合わせを合わせた待ち時間の上限 */
export const GA4_TIMEOUT_MS = 8_000;

export class Ga4TimeoutError extends Error {
    constructor(timeoutMs: number) {
        super(`GA4 の応答が ${timeoutMs}ms 以内に返りませんでした`);
        this.name = 'Ga4TimeoutError';
    }
}

/** gRPC の DEADLINE_EXCEEDED */
const GRPC_DEADLINE_EXCEEDED = 4;

function isTimeout(error: unknown): boolean {
    return error instanceof Ga4TimeoutError || (error as { code?: unknown } | null)?.code === GRPC_DEADLINE_EXCEEDED;
}

export function createGa4Runner<Request, Response>({
    connect,
    log,
    timeoutMs = GA4_TIMEOUT_MS,
}: RunnerOptions<Request, Response>) {
    let shared: Promise<Ga4Connection<Request, Response>> | null = null;

    /**
     * 失敗した接続を次から使わないようにする。止まったトークン更新を、後続の処理が待ち続けるのを防ぐため。
     * 同じ接続を使うほかの処理を中断しないよう、それらが上限時間に達してから閉じる。
     */
    function discard(target: Promise<Ga4Connection<Request, Response>>) {
        if (shared !== target) return;
        shared = null;
        const timer = setTimeout(() => {
            target.then((connection) => connection.close()).catch(() => {});
        }, timeoutMs);
        timer.unref?.();
    }

    return async function run(report: string, request: Request): Promise<Response> {
        const startedAt = performance.now();
        const stageMs: Ga4Log['stageMs'] = {};
        let stage: Stage = 'connect';
        let stageStartedAt = startedAt;
        let finished = false;

        const reused = shared !== null;
        shared ??= connect();
        const current = shared;

        const endStage = () => {
            stageMs[stage] = Math.round(performance.now() - stageStartedAt);
        };
        const nextStage = (next: Stage) => {
            // 上限を過ぎた処理が後から進んでも、GA4 へ問い合わせない
            if (finished) throw new Ga4TimeoutError(timeoutMs);
            endStage();
            stage = next;
            stageStartedAt = performance.now();
        };
        const finish = (result: Ga4Log['result']) => {
            endStage();
            finished = true;
            log({
                event: 'ga4_report',
                report,
                result,
                ...(result === 'ok' ? {} : { failedStage: stage }),
                reused,
                totalMs: Math.round(performance.now() - startedAt),
                stageMs: { ...stageMs },
            });
        };

        const execute = async () => {
            const connection = await current;
            nextStage('auth');
            await connection.authorize();
            nextStage('report');
            const remainingMs = Math.max(1, Math.ceil(timeoutMs - (performance.now() - startedAt)));
            return connection.report(request, remainingMs);
        };

        let timer: ReturnType<typeof setTimeout> | undefined;
        const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Ga4TimeoutError(timeoutMs)), timeoutMs);
        });

        try {
            const response = await Promise.race([execute(), timeout]);
            finish('ok');
            return response;
        } catch (error) {
            finish(isTimeout(error) ? 'timeout' : 'error');
            discard(current);
            throw error;
        } finally {
            clearTimeout(timer);
        }
    };
}
