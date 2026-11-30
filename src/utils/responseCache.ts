/**
 * API Routes の結果を関数インスタンスのメモリに保持する。
 *
 * CDN のキャッシュは URL のクエリなどを変えると回避できるため、回避されても
 * 外部 API の呼び出しや画像生成を繰り返さないようにする。
 * メモリはインスタンスごとに分かれるので、アクセス数そのものを制限する仕組みではない。
 */

/** `s-maxage` がないレスポンス（エラーなど）を保持する時間 */
const DEFAULT_TTL_MS = 60_000;

/**
 * 処理中の結果を共有する上限。関数が途中で止まると Promise が完了しないことがあるため、
 * これを過ぎたら待たずにやり直す。
 */
const IN_FLIGHT_LIMIT_MS = 30_000;

interface StoredResponse {
    body: ArrayBuffer;
    status: number;
    headers: [string, string][];
    expiresAt: number;
}

interface InFlight {
    promise: Promise<StoredResponse>;
    startedAt: number;
}

/** CDN とメモリで保持時間がずれないよう、`s-maxage` から決める */
function getTtlMs(response: Response): number {
    const seconds = /(?:^|[\s,])s-maxage=(\d+)/.exec(response.headers.get('Cache-Control') ?? '')?.[1];
    return seconds === undefined ? DEFAULT_TTL_MS : Number(seconds) * 1000;
}

/**
 * レスポンスのキャッシュを作る。
 *
 * 件数の上限は設けていない。キーには固定の文字列か、公開記事だと確認した値だけを渡し、
 * クエリなどリクエスト側で自由に変えられる値は使わないこと。
 */
export function createResponseCache(now: () => number = Date.now) {
    const stored = new Map<string, StoredResponse>();
    const inFlight = new Map<string, InFlight>();

    async function load(key: string, create: () => Promise<Response>): Promise<StoredResponse> {
        const response = await create();
        const entry: StoredResponse = {
            body: await response.arrayBuffer(),
            status: response.status,
            headers: [...response.headers],
            expiresAt: now() + getTtlMs(response),
        };
        stored.set(key, entry);
        return entry;
    }

    /** 保持中の結果があれば返し、なければ `create` を実行する。例外は保持しない */
    return async function getOrCreate(key: string, create: () => Promise<Response>): Promise<Response> {
        let entry = stored.get(key);

        if (!entry || entry.expiresAt <= now()) {
            let current = inFlight.get(key);
            if (!current || now() - current.startedAt >= IN_FLIGHT_LIMIT_MS) {
                const started: InFlight = { promise: load(key, create), startedAt: now() };
                current = started;
                inFlight.set(key, started);
                const clear = () => {
                    if (inFlight.get(key) === started) inFlight.delete(key);
                };
                started.promise.then(clear, clear);
            }
            entry = await current.promise;
        }

        // 本文は一度しか読めないため、毎回新しい Response を作る
        return new Response(entry.body.slice(0), { status: entry.status, headers: entry.headers });
    };
}
