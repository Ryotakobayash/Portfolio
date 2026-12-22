#!/usr/bin/env node
/**
 * 手元のファイルから Vercel の Preview Deployment を作る（GitHub を経由しない）。
 * 社外に出す前の登壇スライドをレビューしてもらうときに使う。
 *
 * 使い方: pnpm preview:deploy [vercel deploy に渡す追加オプション]
 * 詳細: docs/talk-preview-review.md
 *
 * デプロイ後、固定の URL（PREVIEW_ALIAS）を新しいデプロイに付け替える。
 * レビュアーには固定 URL を一度渡せば、以後は再デプロイのたびに最新版が見える。
 * 未公開スライドの URL を表示し、1 件だけならクリップボードにコピーする。
 *
 * 事故防止のため、次の場合は実行せずに終了する。
 * - 本番に出すオプション（--prod / --target production）が付いている
 * - .vercelignore がない、または .env を除外していない（CLI は既定で .env をアップロードする）
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TALKS_DIR = path.join(ROOT, 'src/content/talks');

/** レビュー用の固定 URL。環境変数 PREVIEW_ALIAS で上書きできる */
export const DEFAULT_ALIAS = 'ryota5884-talk-review.vercel.app';

/** 本番デプロイにつながるオプションを返す。なければ空配列 */
export function findProductionArgs(args) {
    const found = [];
    args.forEach((arg, i) => {
        if (arg === '--prod' || arg === '--production') found.push(arg);
        if (arg === '--target=production') found.push(arg);
        if (arg === '--target' && args[i + 1] === 'production') found.push(`${arg} ${args[i + 1]}`);
    });
    return found;
}

/** .vercelignore の内容が .env を除外しているか */
export function ignoresEnvFiles(content) {
    return content
        .split('\n')
        .map((line) => line.trim())
        .some((line) => line === '.env*' || line === '.env' || line === '/.env*' || line === '/.env');
}

/** vercel deploy の標準出力から、作成されたデプロイのホスト名を取り出す */
export function parseDeploymentHost(stdout) {
    const toHost = (value) =>
        typeof value === 'string' && value ? value.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : null;
    try {
        const json = JSON.parse(stdout);
        const fromJson = toHost(json.url) ?? toHost(json.deployment?.url);
        if (fromJson) return fromJson;
        const fromMessage = /Deployment (\S+\.vercel\.app) ready/.exec(json.message ?? '');
        if (fromMessage) return fromMessage[1];
    } catch {
        // JSON でなければ下の正規表現で探す
    }
    const match = /https:\/\/([a-z0-9-]+\.vercel\.app)/.exec(stdout);
    return match ? match[1] : null;
}

/** frontmatter に published: true がないスライドの slug を返す */
export function unpublishedSlugs(contents) {
    return contents
        .map((content) => /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1] ?? '')
        .filter((fm) => !/^published:\s*true\s*$/m.test(fm))
        .map((fm) => /^slug:\s*["']?([^"'\s]+)["']?\s*$/m.exec(fm)?.[1])
        .filter(Boolean);
}

function vercel(args) {
    // 進捗は stderr に出るのでそのまま流し、stdout だけ受け取る
    return spawnSync('pnpm', ['dlx', 'vercel', ...args], {
        cwd: ROOT,
        encoding: 'utf8',
        stdio: ['inherit', 'pipe', 'inherit'],
    });
}

function main(args) {
    const productionArgs = findProductionArgs(args);
    if (productionArgs.length > 0) {
        console.error(`✖ 本番に出すオプション（${productionArgs.join(', ')}）は使えません。`);
        console.error('  本番への公開は main ブランチへのマージで行います。');
        return 1;
    }

    const ignorePath = path.join(ROOT, '.vercelignore');
    if (!existsSync(ignorePath) || !ignoresEnvFiles(readFileSync(ignorePath, 'utf8'))) {
        console.error('✖ .vercelignore がないか、.env を除外していません。');
        console.error('  このままだと .env（秘密情報）が Vercel にアップロードされるため中止します。');
        return 1;
    }

    console.log('▶ Preview Deployment を作成します（本番には出ません）');
    const deploy = vercel(['deploy', '--json', ...args]);
    if (deploy.status !== 0) {
        process.stdout.write(deploy.stdout ?? '');
        return deploy.status ?? 1;
    }
    const deploymentHost = parseDeploymentHost(deploy.stdout);
    if (!deploymentHost) {
        process.stdout.write(deploy.stdout);
        console.error('✖ デプロイはできましたが、URL を読み取れませんでした。上の出力から確認してください。');
        return 1;
    }
    console.log(`\n✔ デプロイ: https://${deploymentHost}`);

    const alias = process.env.PREVIEW_ALIAS || DEFAULT_ALIAS;
    const aliased = vercel(['alias', 'set', deploymentHost, alias]);
    const base = aliased.status === 0 ? `https://${alias}` : `https://${deploymentHost}`;
    if (aliased.status === 0) {
        console.log(`✔ 固定 URL をこのデプロイに付け替えました: ${base}`);
    } else {
        console.error(`⚠ 固定 URL（${alias}）の付け替えに失敗しました。デプロイ URL を使ってください。`);
    }

    const slugs = unpublishedSlugs(
        readdirSync(TALKS_DIR)
            .filter((name) => /\.mdx?$/.test(name))
            .map((name) => readFileSync(path.join(TALKS_DIR, name), 'utf8')),
    );
    const urls = slugs.map((slug) => `${base}/slides/${slug}`);
    if (urls.length > 0) {
        console.log('\n未公開スライド:');
        for (const url of urls) console.log(`  ${url}`);
    }
    if (urls.length === 1 && process.platform === 'darwin') {
        spawnSync('pbcopy', { input: urls[0] });
        console.log('  （クリップボードにコピーしました）');
    }
    console.log('\n社外の人に見せるときは、固定 URL を開いて Vercel ツールバーの Share から共有リンクを発行します。');
    return 0;
}

// テストから import されたときは実行しない
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exit(main(process.argv.slice(2)));
}
