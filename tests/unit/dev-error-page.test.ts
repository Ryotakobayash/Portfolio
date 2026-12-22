import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { dev } from 'astro';

test('開発時の500ページに例外と発生箇所を表示する', async () => {
    const root = await realpath(await mkdtemp(join(tmpdir(), 'astro-error-page-')));
    let server: Awaited<ReturnType<typeof dev>> | undefined;

    try {
        await mkdir(join(root, 'src/pages'), { recursive: true });
        await mkdir(join(root, 'src/layouts'), { recursive: true });
        await symlink(resolve('node_modules'), join(root, 'node_modules'), 'dir');
        await copyFile(resolve('src/pages/500.astro'), join(root, 'src/pages/500.astro'));
        await writeFile(join(root, 'src/layouts/BaseLayout.astro'), '<html><body><slot /></body></html>');
        await writeFile(join(root, 'src/consts.ts'), "export const SITE_NAME = 'test';");
        await writeFile(join(root, 'src/pages/failure.astro'), "---\nthrow new Error('テスト用の例外');\n---\n");
        await writeFile(join(root, 'src/pages/string-failure.astro'), "---\nthrow '<script>失敗</script>';\n---\n");

        server = await dev({ root, server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
        const baseUrl = `http://127.0.0.1:${server.address.port}`;
        const response = await fetch(`${baseUrl}/failure`);
        const html = await response.text();

        assert.equal(response.status, 500);
        assert.match(html, /開発時のエラー詳細/);
        assert.match(html, /テスト用の例外/);
        assert.match(html, /failure\.astro:2:1/);

        const stringResponse = await fetch(`${baseUrl}/string-failure`);
        const stringHtml = await stringResponse.text();
        assert.equal(stringResponse.status, 500);
        assert.match(stringHtml, /&lt;script&gt;失敗&lt;\/script&gt;/);
        assert.doesNotMatch(stringHtml, /<script>失敗<\/script>/);

        const directPage = await fetch(`${baseUrl}/500`);
        assert.match(await directPage.text(), /例外の詳細はありません/);
    } finally {
        await server?.stop();
        await rm(root, { recursive: true, force: true });
    }
});
