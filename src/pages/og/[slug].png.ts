import type { APIRoute } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { readFile } from 'node:fs/promises';
import { getPublishedPosts } from '../../utils/posts';
import { createResponseCache } from '../../utils/responseCache';
import { SITE_NAME_UPPER } from '../../consts';
import { themeColors } from '../../styles/generated/theme-colors';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

// SSRモードで動作させるため、getStaticPathsはエクスポートしない

const getCached = createResponseCache();

// サイトのライトテーマと同じ色を使う。satori は CSS 変数を読めないため、
// tokens/ の DTCG トークンから生成した定数を参照する
const light = themeColors.light;
const C = {
    bg: light.bg,
    bgCard: light['bg-card'],
    text: light.text,
    muted: light['text-muted'],
    border: light.border,
    primary: light.primary,
    accent2: light['accent-2'],
};

// リポジトリ同梱の Noto Sans JP(フル収録)を読み込む。
// パスは cwd 相対: dev ではプロジェクトルート、Vercel では adapter の
// includeFiles(astro.config.mjs)により /var/task 配下に同じ相対パスで同梱される。
// モジュールスコープで1度だけ読み、warm インスタンスでは再利用する。
let fontsPromise: Promise<[Buffer, Buffer]> | null = null;
function loadFonts(): Promise<[Buffer, Buffer]> {
    fontsPromise ??= Promise.all([
        readFile('src/assets/fonts/NotoSansJP-Regular.otf'),
        readFile('src/assets/fonts/NotoSansJP-Bold.otf'),
    ]);
    return fontsPromise;
}

// タイトルから決定的に表情を変えるためのハッシュ(djb2)
function hashString(s: string): number {
    let h = 5381;
    for (let i = 0; i < s.length; i++) {
        h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

type Node = { type: string; props: Record<string, unknown> };

// 新しい satori は box-sizing の既定が content-box のため、枠線・余白を含めて寸法を決める要素には
// border-box を明示する（ないと枠が画像の外へはみ出す）
// 同心円の軌道リング(OrbitalBackground のモチーフ)。中心 (cx, cy)・タイトルハッシュで傾きが変わる
function orbitRings(cx: number, cy: number, tilt: number, satellites: number[]): Node[] {
    const ring = (r: number, style: Record<string, unknown>): Node => ({
        type: 'div',
        props: {
            style: {
                position: 'absolute',
                left: `${cx - r}px`,
                top: `${cy - r}px`,
                width: `${r * 2}px`,
                boxSizing: 'border-box',
                height: `${r * 2}px`,
                borderRadius: '9999px',
                ...style,
            },
        },
    });
    const dot = (r: number, angleDeg: number, size: number, color: string): Node => {
        const rad = (angleDeg * Math.PI) / 180;
        return {
            type: 'div',
            props: {
                style: {
                    position: 'absolute',
                    left: `${cx + r * Math.cos(rad) - size / 2}px`,
                    top: `${cy + r * Math.sin(rad) - size / 2}px`,
                    width: `${size}px`,
                    height: `${size}px`,
                    borderRadius: '9999px',
                    backgroundColor: color,
                },
            },
        };
    };
    return [
        // 惑星本体
        ring(70, { border: `2px solid ${C.primary}` }),
        // 土星風の環(傾きはタイトルハッシュ由来)
        {
            type: 'div',
            props: {
                style: {
                    position: 'absolute',
                    left: `${cx - 140}px`,
                    top: `${cy - 140}px`,
                    width: '280px',
                    height: '280px',
                    borderRadius: '9999px',
                    boxSizing: 'border-box',
                    border: `2px dashed ${C.accent2}`,
                    transform: `rotate(${tilt}deg) scaleY(0.32)`,
                },
            },
        },
        // 外周軌道
        ring(150, { border: `2px solid ${C.border}` }),
        ring(225, { border: `2px dashed ${C.border}` }),
        ring(300, { border: `1px solid ${C.border}` }),
        // 軌道上の衛星(位置はハッシュ由来)
        dot(150, satellites[0], 12, C.primary),
        dot(225, satellites[1], 9, C.accent2),
        dot(300, satellites[2], 7, C.muted),
    ];
}

// パンチカード風ドットグリッド(DotGrid のモチーフ)
function dotGrid(cols: number, rows: number, dotSize: number, gap: number, color: string): Node {
    const cells: Node[] = [];
    for (let i = 0; i < cols * rows; i++) {
        cells.push({
            type: 'div',
            props: {
                style: {
                    width: `${dotSize}px`,
                    height: `${dotSize}px`,
                    backgroundColor: color,
                },
            },
        });
    }
    return {
        type: 'div',
        props: {
            style: {
                display: 'flex',
                flexWrap: 'wrap',
                width: `${cols * (dotSize + gap) - gap}px`,
                gap: `${gap}px`,
                opacity: 0.5,
            },
            children: cells,
        },
    };
}

async function createImageResponse(post: CollectionEntry<'posts'>): Promise<Response> {
    const title = post.data.title;
    const date = new Date(post.data.date).toISOString().slice(0, 10);
    const tags: string[] = (post.data.tags || []).slice(0, 3);
    const siteName = SITE_NAME_UPPER;

    // 記事ページ(posts/[slug].astro)と同じロジックで読了時間を推定
    const charCount = (post.body || '').length;
    const readingTime = Math.max(1, Math.ceil(charCount / 500));

    const hash = hashString(title);
    const tilt = (hash % 51) - 25; // -25deg 〜 +25deg
    const satellites = [hash % 360, (hash * 7) % 360, (hash * 13) % 360];

    // タイトル長でフォントサイズを段階調整(3行クランプ)
    const titleSize = title.length <= 18 ? 64 : title.length <= 30 ? 56 : 48;

    let fontRegular: Buffer;
    let fontBold: Buffer;
    try {
        [fontRegular, fontBold] = await loadFonts();
    } catch (e) {
        console.error('Font load failed:', e);
        fontsPromise = null; // 失敗をキャッシュしない
        return new Response('Font load failed', { status: 500 });
    }

    // 計器風メタブロック(サイトのカードと同じ「左に2pxのプライマリ罫線」)
    const meter = (label: string, value: string, unit?: string): Node => ({
        type: 'div',
        props: {
            style: {
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                paddingLeft: '18px',
                borderLeft: `3px solid ${C.primary}`,
            },
            children: [
                {
                    type: 'div',
                    props: {
                        style: {
                            fontSize: '20px',
                            letterSpacing: '3px',
                            color: C.muted,
                        },
                        children: label,
                    },
                },
                {
                    type: 'div',
                    props: {
                        style: {
                            // satori は alignItems: baseline 非対応のため flex-end + 単位側の
                            // paddingBottom でベースラインを合わせる(下の unit 側と対)
                            display: 'flex',
                            alignItems: 'flex-end',
                            gap: '6px',
                        },
                        children: [
                            {
                                type: 'div',
                                props: {
                                    style: { fontSize: '40px', fontWeight: 700, color: C.text },
                                    children: value,
                                },
                            },
                            ...(unit
                                ? [
                                      {
                                          type: 'div',
                                          props: {
                                              style: { fontSize: '22px', color: C.muted, paddingBottom: '5px' },
                                              children: unit,
                                          },
                                      },
                                  ]
                                : []),
                        ],
                    },
                },
            ],
        },
    });

    const tagBadge = (tag: string): Node => ({
        type: 'div',
        props: {
            style: {
                fontSize: '23px',
                color: C.primary,
                border: `2px solid ${C.border}`,
                borderRadius: '4px',
                padding: '7px 16px',
                backgroundColor: C.bgCard,
            },
            children: `# ${tag}`,
        },
    });

    const svg = await satori(
        {
            type: 'div',
            props: {
                style: {
                    display: 'flex',
                    width: '100%',
                    height: '100%',
                    backgroundColor: C.bg,
                    fontFamily: 'Noto Sans JP',
                    boxSizing: 'border-box',
                    padding: '28px',
                },
                children: [
                    // 計器盤フレーム
                    {
                        type: 'div',
                        props: {
                            style: {
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                width: '100%',
                                height: '100%',
                                border: `2px solid ${C.border}`,
                                borderRadius: '8px',
                                boxSizing: 'border-box',
                                padding: '48px 56px',
                                position: 'relative',
                                overflow: 'hidden',
                            },
                            children: [
                                // 背景装飾: 軌道リング(外周は右端で見切れる)
                                ...orbitRings(1055, 315, tilt, satellites),
                                // ヘッダー行: ワードマーク + ドットグリッド
                                {
                                    type: 'div',
                                    props: {
                                        style: {
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                        },
                                        children: [
                                            {
                                                type: 'div',
                                                props: {
                                                    style: {
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '16px',
                                                    },
                                                    children: [
                                                        {
                                                            type: 'div',
                                                            props: {
                                                                style: {
                                                                    width: '14px',
                                                                    height: '14px',
                                                                    backgroundColor: C.primary,
                                                                },
                                                            },
                                                        },
                                                        {
                                                            type: 'div',
                                                            props: {
                                                                style: {
                                                                    fontSize: '26px',
                                                                    fontWeight: 700,
                                                                    letterSpacing: '5px',
                                                                    color: C.primary,
                                                                },
                                                                children: siteName,
                                                            },
                                                        },
                                                    ],
                                                },
                                            },
                                            dotGrid(16, 3, 4, 8, C.muted),
                                        ],
                                    },
                                },
                                // タイトル
                                {
                                    type: 'div',
                                    props: {
                                        style: {
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '28px',
                                            maxWidth: '840px',
                                        },
                                        children: [
                                            {
                                                type: 'div',
                                                props: {
                                                    style: {
                                                        fontSize: `${titleSize}px`,
                                                        fontWeight: 700,
                                                        lineHeight: 1.35,
                                                        color: C.text,
                                                        lineClamp: 3,
                                                    },
                                                    children: title,
                                                },
                                            },
                                            ...(tags.length
                                                ? [
                                                      {
                                                          type: 'div',
                                                          props: {
                                                              style: { display: 'flex', gap: '12px' },
                                                              children: tags.map(tagBadge),
                                                          },
                                                      },
                                                  ]
                                                : []),
                                        ],
                                    },
                                },
                                // フッター行: 計器メタ
                                {
                                    type: 'div',
                                    props: {
                                        style: {
                                            display: 'flex',
                                            alignItems: 'flex-end',
                                            gap: '48px',
                                        },
                                        children: [
                                            meter('DATE', date),
                                            meter('READ', `~${readingTime}`, 'MIN'),
                                        ],
                                    },
                                },
                            ],
                        },
                    },
                ],
            },
        } as any,
        {
            width: 1200,
            height: 630,
            fonts: [
                { name: 'Noto Sans JP', data: fontRegular, weight: 400, style: 'normal' },
                { name: 'Noto Sans JP', data: fontBold, weight: 700, style: 'normal' },
            ],
        }
    );

    const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: 1200 },
    });

    const buffer = resvg.render().asPng();

    return new Response(new Uint8Array(buffer), {
        headers: {
            'Content-Type': 'image/png',
            // CDNキャッシュ設定 (1日)
            'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
    });
}

export const GET: APIRoute = async ({ params }) => {
    const { slug } = params;
    if (!slug) return new Response('Not Found', { status: 404 });

    const posts = await getPublishedPosts();
    const post = posts.find((p) => (p.data.slug || p.id) === slug);

    if (!post) {
        return new Response('Post Not Found', { status: 404 });
    }

    // 公開記事だけをキーにする。digest を含めるのは、開発中に記事を書き換えたとき画像へ反映するため
    return getCached(`${slug}:${post.digest}`, () => createImageResponse(post));
};
