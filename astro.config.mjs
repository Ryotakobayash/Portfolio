// @ts-check
import { defineConfig, envField } from 'astro/config';

import { unified } from '@astrojs/markdown-remark';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeExternalLinks from 'rehype-external-links';
import remarkBreaks from 'remark-breaks';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.ryota5884.com',
  output: 'server',
  // Astro 6と同じHTML空白処理を維持し、インライン要素間の意図しない結合を防ぐ
  compressHTML: true,
  // コンテンツの slug 重複や、同じURLを生成するルートの衝突を警告で済ませずビルドエラーにする
  prerenderConflictBehavior: 'error',
  env: {
    schema: {
      GA4_PROPERTY_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      GCP_PROJECT_NUMBER: envField.string({ context: 'server', access: 'secret', optional: true }),
      GCP_WORKLOAD_IDENTITY_POOL_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      GCP_SERVICE_ACCOUNT_EMAIL: envField.string({ context: 'server', access: 'secret', optional: true }),
      GITHUB_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  integrations: [
    react(),
    expressiveCode({
      themes: ['github-dark', 'github-light'],
      themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
      styleOverrides: {
        borderRadius: '0',
        codeFontFamily: 'var(--font-mono)',
        frames: {
          shadowColor: 'transparent',
        },
      },
    }),
    mdx(),
    sitemap(),
  ],
  markdown: {
    // Astro 7でも既存のremark/rehypeプラグインによる記事変換を維持する
    processor: unified({
      remarkPlugins: [remarkBreaks],
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: 'append',
            properties: {
              className: ['heading-anchor'],
              ariaLabel: 'このセクションへのリンク',
            },
            content: { type: 'text', value: '#' },
          },
        ],
        [
          rehypeExternalLinks,
          {
            target: '_blank',
            rel: ['noopener', 'noreferrer'],
          },
        ],
      ],
    }),
  },
  adapter: vercel({
    // OGP画像生成（satori）がfsで読むフォントをServerless Functionへ同梱する
    includeFiles: [
      'src/assets/fonts/NotoSansJP-Regular.otf',
      'src/assets/fonts/NotoSansJP-Bold.otf',
    ],
  }),
  vite: {
    build: {
      // CSP をハッシュ方式で enforce するため、処理済みスクリプトはページに埋め込まず外部ファイルにする。
      // 埋め込むとページごとに内容が変わり、SSR ページのハッシュをビルド時に集められない。
      // 画像・CSS などは Vite の既定（undefined）のまま。
      assetsInlineLimit: (filePath) => (/\.(m?js|ts)$/.test(filePath) ? false : undefined),
    },
    // 開発時にブラウザで使う依存を起動時にまとめて事前バンドルする。
    // - R3F・Drei・Three を別 chunk へ分割せず、Canvas コンテキストを共有する
    // - ページを開いてから新しい依存が見つかると Vite が事前バンドルを作り直し、
    //   読み込み途中のモジュールが 504 (Outdated Optimize Dep) になって island のハイドレーションが失敗する。
    //   動的 import や ClientRouter の仮想モジュールのように、起動時に見つからない依存もここに書く
    optimizeDeps: {
      include: [
        '@react-three/fiber',
        '@react-three/drei',
        'three',
        'three/addons/loaders/OBJLoader.js',
        'highcharts',
        'highcharts-react-official',
        'highcharts/modules/accessibility',
        'highcharts/modules/networkgraph',
        'highcharts/modules/heatmap',
        'highcharts/modules/treemap',
        'fuse.js',
        'astro/virtual-modules/transitions-router.js',
        'astro/virtual-modules/transitions-types.js',
        'astro/virtual-modules/transitions-events.js',
        'astro/virtual-modules/transitions-swap-functions.js',
      ],
    },
  },
});
