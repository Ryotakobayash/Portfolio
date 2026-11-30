import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { createGa4Runner, Ga4TimeoutError, type Ga4Connection, type Ga4Log } from '../../src/utils/ga4Runner.ts';

type Connection = Ga4Connection<string, string>;

const TIMEOUT_MS = 50;
const never = () => new Promise<never>(() => {});

/** 接続ごとの動作を順に渡し、作成・終了した接続とログを記録する */
function setup(...behaviors: Partial<Connection>[]) {
    const logs: Ga4Log[] = [];
    const closed: number[] = [];
    const state = { connections: 0 };
    const run = createGa4Runner<string, string>({
        timeoutMs: TIMEOUT_MS,
        log: (entry) => logs.push(entry),
        connect: async () => {
            const index = state.connections;
            state.connections += 1;
            return {
                authorize: async () => {},
                report: async (request) => `${request} の結果`,
                close: async () => closed.push(index),
                ...behaviors[index],
            };
        },
    });
    return { run, logs, closed, state };
}

describe('createGa4Runner', () => {
    test('接続を使い回し、処理ごとの時間を記録する', async () => {
        const { run, logs, state } = setup();
        assert.equal(await run('timeline', 'a'), 'a の結果');
        assert.equal(await run('treemap', 'b'), 'b の結果');
        assert.equal(state.connections, 1);
        assert.deepEqual(logs.map(({ report, result, reused }) => ({ report, result, reused })), [
            { report: 'timeline', result: 'ok', reused: false },
            { report: 'treemap', result: 'ok', reused: true },
        ]);
        assert.deepEqual(Object.keys(logs[0].stageMs), ['connect', 'auth', 'report']);
        assert.equal(logs[0].failedStage, undefined);
    });

    test('同時に呼ばれても接続は1つだけ作る', async () => {
        const { run, state } = setup();
        await Promise.all([run('a', 'a'), run('b', 'b'), run('c', 'c')]);
        assert.equal(state.connections, 1);
    });

    test('認証が止まったら上限時間で打ち切り、次は新しい接続を使う', async () => {
        const { run, logs, state } = setup({ authorize: never });
        await assert.rejects(run('a', 'a'), Ga4TimeoutError);
        assert.equal(logs[0].result, 'timeout');
        assert.equal(logs[0].failedStage, 'auth');
        assert.ok(logs[0].totalMs < TIMEOUT_MS * 10);
        assert.equal(await run('a', 'b'), 'b の結果');
        assert.equal(state.connections, 2);
        assert.equal(logs[1].reused, false);
    });

    test('上限時間を過ぎて認証が終わっても、GA4 へ問い合わせない', async () => {
        let reports = 0;
        const { run, logs } = setup({
            authorize: () => sleep(TIMEOUT_MS * 2),
            report: async () => {
                reports += 1;
                return '';
            },
        });
        await assert.rejects(run('a', 'a'), Ga4TimeoutError);
        await sleep(TIMEOUT_MS * 2);
        assert.equal(reports, 0);
        assert.equal(logs.length, 1);
    });

    test('問い合わせには、認証までにかかった時間を引いた残り時間を渡す', async () => {
        let received = 0;
        const { run } = setup({
            authorize: () => sleep(20),
            report: async (_request, timeoutMs) => {
                received = timeoutMs;
                return '';
            },
        });
        await run('a', 'a');
        assert.ok(received > 0 && received <= TIMEOUT_MS - 15, `残り時間: ${received}ms`);
    });

    test('失敗した接続は、ほかの処理が終わる時間を空けてから1回だけ閉じる', async () => {
        const failure = new Error('失敗');
        const { run, logs, closed } = setup({ report: async () => { throw failure; } });
        const results = await Promise.allSettled([run('a', 'a'), run('b', 'b')]);
        assert.ok(results.every((result) => result.status === 'rejected' && result.reason === failure));
        assert.deepEqual(logs.map(({ result, failedStage }) => [result, failedStage]), [['error', 'report'], ['error', 'report']]);
        assert.deepEqual(closed, []);
        await sleep(TIMEOUT_MS * 2);
        assert.deepEqual(closed, [0]);
    });

    test('gRPC の期限切れもタイムアウトとして記録する', async () => {
        const { run, logs } = setup({ report: async () => { throw Object.assign(new Error('期限切れ'), { code: 4 }); } });
        await assert.rejects(run('a', 'a'), /期限切れ/);
        assert.equal(logs[0].result, 'timeout');
    });

    test('接続の作成に失敗しても、次は作り直す', async () => {
        let calls = 0;
        const logs: Ga4Log[] = [];
        const run = createGa4Runner<string, string>({
            timeoutMs: TIMEOUT_MS,
            log: (entry) => logs.push(entry),
            connect: async () => {
                calls += 1;
                if (calls === 1) throw new Error('接続失敗');
                return { authorize: async () => {}, report: async () => 'ok', close: async () => {} };
            },
        });
        await assert.rejects(run('a', 'a'), /接続失敗/);
        assert.equal(logs[0].failedStage, 'connect');
        assert.equal(await run('a', 'a'), 'ok');
    });
});
