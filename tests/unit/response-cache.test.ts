import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { createResponseCache } from '../../src/utils/responseCache.ts';

/** 時刻を手で進められるキャッシュと、呼ばれた回数を数える処理を用意する */
function setup(headers: Record<string, string> = { 'Cache-Control': 'public, s-maxage=3600' }, status = 200) {
    const state = { time: 0, calls: 0 };
    const cache = createResponseCache(() => state.time);
    const create = async () => {
        state.calls += 1;
        return Response.json({ call: state.calls }, { status, headers });
    };
    return { state, cache, create };
}

describe('createResponseCache', () => {
    test('期限内は処理を1回だけ行い、本文・ヘッダーを毎回返す', async () => {
        const { state, cache, create } = setup();
        for (let i = 0; i < 3; i += 1) {
            const response = await cache('a', create);
            assert.deepEqual(await response.json(), { call: 1 });
            assert.equal(response.headers.get('Cache-Control'), 'public, s-maxage=3600');
            assert.match(response.headers.get('Content-Type') ?? '', /application\/json/);
        }
        assert.equal(state.calls, 1);
    });

    test('s-maxage を過ぎたら取得し直す', async () => {
        const { state, cache, create } = setup();
        await cache('a', create);
        state.time = 3_599_999;
        await cache('a', create);
        assert.equal(state.calls, 1);
        state.time = 3_600_000;
        assert.deepEqual(await (await cache('a', create)).json(), { call: 2 });
    });

    test('同時リクエストは1回にまとめる', async () => {
        const { state, cache, create } = setup();
        const responses = await Promise.all(Array.from({ length: 10 }, () => cache('a', create)));
        assert.equal(state.calls, 1);
        for (const response of responses) assert.deepEqual(await response.json(), { call: 1 });
    });

    test('キーが違えば別々に保持する', async () => {
        const { state, cache, create } = setup();
        await cache('a', create);
        await cache('b', create);
        assert.equal(state.calls, 2);
    });

    test('s-maxage のないエラー応答は、ステータスを保って60秒だけ保持する', async () => {
        const { state, cache, create } = setup({}, 502);
        assert.equal((await cache('a', create)).status, 502);
        state.time = 59_999;
        assert.equal((await cache('a', create)).status, 502);
        assert.equal(state.calls, 1);
        state.time = 60_000;
        await cache('a', create);
        assert.equal(state.calls, 2);
    });

    test('例外は保持せず、次のリクエストでやり直す', async () => {
        const { state, cache, create } = setup();
        await assert.rejects(cache('a', async () => { throw new Error('失敗'); }), /失敗/);
        assert.equal((await cache('a', create)).status, 200);
        assert.equal(state.calls, 1);
    });

    test('処理が止まったままなら、30秒後のリクエストでやり直す', async () => {
        const { state, cache, create } = setup();
        void cache('a', () => new Promise<Response>(() => {}));
        state.time = 30_000;
        assert.deepEqual(await (await cache('a', create)).json(), { call: 1 });
    });
});
