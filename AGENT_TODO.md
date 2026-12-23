# Agent TODOs

AIエージェントと人間が協業して開発を進めるためのタスク管理レジストリです。
本ファイルはAIエージェントによる機械的な走査・パース・更新に最適化（Agent-First）されています。

---

## 🤖 エージェント実行プロトコル (Agent Protocol)

AIエージェントは以下の手順に厳密に従ってタスクを処理してください。

1. **タスクの特定**:
   - ユーザーから特定のタスク指定がない場合、下記 [Task Registry](#-task-registry) から優先度（`P0` > `P1` > `P2`）が最も高く、Status が `TODO` のものを選択する。
2. **着手 (In Progress)**:
   - 対象タスクのブロックを**他セクションへ移動させない**こと（インプレース更新）。
   - [Task Registry](#-task-registry) テーブルの当該行の `Status` を `IN_PROGRESS` に更新する。
   - 詳細ブロック内の `Status:` を `IN_PROGRESS` に更新する。
3. **実装**:
   - `Target Files` に指定されたファイルを中心に編集する。
   - `Acceptance Criteria` の全条件を満たすように実装する。
4. **検証**:
   - `Verification Command`（例: `pnpm build`）を実行し、エラーのないことを確認する。
5. **完了 (Done)**:
   - [Task Registry](#-task-registry) テーブルの `Status` を `DONE` に更新する。
   - 詳細ブロック内の `Status:` を `DONE` に更新し、`Completed:` に完了日（YYYY-MM-DD）を追記する。
   - タスク単位で Git コミットを作成する（コミットメッセージは日本語）。

---

## 📊 Task Registry (全タスク一覧)

AIエージェントはタスク着手時にまずこのテーブルを走査してください。

| ID | Title | Priority | Status | Target Files |
| :-- | :-- | :-- | :-- | :-- |
| [`TASK-001`](#task-001) | CLS 改善 — client:only 要素の高さ予約とサムネイル SSR 化 | P0 | `DONE` | `src/pages/posts/[slug].astro`, `src/components/...` |
| [`TASK-002`](#task-002) | note アカウント記事のフォーク連携 | P1 | `DONE` | `src/pages/about.astro`, `src/pages/api/...` |
| [`TASK-003`](#task-003) | 読了プログレスの Scroll-driven Animations 実装 | P1 | `WONT_DO` | `src/pages/posts/[slug].astro`, `src/styles/global.css` |
| [`TASK-004`](#task-004) | saturn.obj のメッシュ削減または glTF/Draco 圧縮 | P2 | `DONE` | `public/models/saturn.obj` |
| [`TASK-005`](#task-005) | CRTOverlay の完成 — RGBシャドウマスク（つぶつぶピクセルグリッド） | P2 | `DONE` | `src/components/CRTOverlay.astro`, `src/styles/global.css` |
| [`TASK-006`](#task-006) | ArticleTreemap の PV データ復活（Categorical / Sequential 切り替えUI） | P2 | `DONE` | `src/components/ArticleTreemap.tsx`, `src/pages/api/pv/treemap.ts` |
| [`TASK-007`](#task-007) | AsciiBackground の 404 ページへの適用（信号途絶演出） | P2 | `DONE` | `src/components/AsciiBackground.tsx`, `src/pages/404.astro` |
| [`TASK-008`](#task-008) | SkillRadar の救出と GitHubActivity との統合 | P2 | `BLOCKED` | `src/pages/about.astro`, `src/components/SkillRadar.tsx` |
| [`TASK-009`](#task-009) | CSP (Content-Security-Policy) の段階導入 | P3 | `DONE` | `vercel.json` |
| [`TASK-010`](#task-010) | モバイル表示時の ASCII 装飾の最適化・見え方改善 | P2 | `DONE` | `src/components/AsciiBackground.tsx`, `src/components/slides/SlideAsciiCanvas.tsx` |
| [`TASK-011`](#task-011) | ブログ記事の脚注（Footnote）UI/UX 刷新（Popover 化と目次衝突の解消） | P1 | `DONE` | `src/pages/posts/[slug].astro` |
| [`TASK-012`](#task-012) | 視覚効果・装飾（FX / CRT）ON/OFF 切り替え機能（a11y 配慮） | P1 | `DONE` | `src/layouts/BaseLayout.astro`, `src/styles/global.css` |
| [`TASK-013`](#task-013) | 脚注（Footnote）の戻りジャンプ位置の最適化（スクロール余白・文脈可視化・ハイライト） | P1 | `DONE` | `src/pages/posts/[slug].astro` |
| [`TASK-014`](#task-014) | CRTエフェクトの網羅的強化（画面湾曲・ベゼル・走査ビーム・ガラス反射・電源ON/OFF展開） | P1 | `DONE` | `src/components/CRTOverlay.astro`, `src/styles/global.css`, `src/layouts/BaseLayout.astro` |
| [`TASK-015`](#task-015) | ブログ記事新規作成スクリプトの導入と執筆・画像管理ガイドラインの整備 | P1 | `DONE` | `scripts/new-post.mjs`, `package.json`, `docs/article-workflow.md`, `README.md`, `AGENTS.md` |
| [`TASK-016`](#task-016) | Astro 7 と関連 Integration へのメジャーアップデート | P0 | `DONE` | `package.json`, `pnpm-lock.yaml`, `astro.config.mjs` |
| [`TASK-017`](#task-017) | ダッシュボード数値の信頼性改善 | P0 | `DONE` | `src/pages/about.astro`, `src/components/PostBurndown.tsx`, `src/pages/api/pv/...`, `src/components/...` |
| [`TASK-018`](#task-018) | スライド画面のClientRouterライフサイクル対応 | P0 | `DONE` | `src/pages/slides/[slug].astro` |
| [`TASK-019`](#task-019) | 秘密情報ファイルの誤コミット防止 | P0 | `DONE` | `.gitignore` |
| [`TASK-020`](#task-020) | サイトの位置づけをポートフォリオから個人サイトへ変更 | P1 | `DONE` | `README.md`, `AGENTS.md`, `src/consts.ts`, `src/layouts/BaseLayout.astro`, `src/pages/rss.xml.ts`, `src/pages/feed.json.ts` |
| [`TASK-021`](#task-021) | 共通アクセシビリティ基盤の改善 | P1 | `DONE` | `src/layouts/BaseLayout.astro`, `src/styles/global.css` |
| [`TASK-022`](#task-022) | API防御の強化（slug検証・タイムアウト・エラーログ安全化） | P0 | `DONE` | `src/pages/api/pv/[slug].ts`, `src/pages/api/github/contributions.ts` |
| [`TASK-023`](#task-023) | SEO基盤の整備（canonical・description・OGP・JSON-LD） | P1 | `DONE` | `src/layouts/BaseLayout.astro`, `src/pages/posts/[slug].astro` |
| [`TASK-024`](#task-024) | Biome lint と GitHub Actions CI の導入 | P0 | `DONE` | `biome.json`, `.github/workflows/ci.yml`, `package.json` |
| [`TASK-025`](#task-025) | 第2段階の残り（reduced-motion・更新日対応） | P1 | `DONE` | `src/components/QuadtreeThumbnail.tsx`, `src/content.config.ts`, `src/components/ArticlePerformance.tsx` |
| [`TASK-026`](#task-026) | 性能・保守性の改善（Island遅延化・外部記事統合・型安全性） | P2 | `DONE` | `src/pages/*.astro`, `src/utils/note.ts`, `src/utils/treemapUtils.ts` |
| [`TASK-027`](#task-027) | CSPをReport-OnlyからEnforceへ移行 | P1 | `IN_PROGRESS` | `vercel.json`, `scripts/csp-headers.mjs` |
| [`TASK-028`](#task-028) | E2E / Integration テストの導入 | P1 | `IN_PROGRESS` | `tests/`, `package.json`, `.github/workflows/ci.yml` |
| [`TASK-029`](#task-029) | Content Collectionsの日付形式・slug重複検証 | P2 | `DONE` | `src/content.config.ts` |
| [`TASK-030`](#task-030) | 記事画像のastro:assetsレスポンシブ最適化 | P2 | `DONE` | `src/pages/posts/[slug].astro`, `src/components/CustomImage.astro` |
| [`TASK-031`](#task-031) | 記事ページのインラインスクリプト分割 | P2 | `DONE` | `src/pages/posts/[slug].astro` |
| [`TASK-032`](#task-032) | アクセシビリティ実測と残課題の修正（Lighthouse・axe） | P2 | `IN_PROGRESS` | `src/styles/global.css`, `src/components/` |
| [`TASK-033`](#task-033) | サイト全体のFX（CRT装飾）機能の削除 | P1 | `DONE` | `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `src/components/CRTOverlay.astro` |
| [`TASK-034`](#task-034) | talks・スライドのa11y修正と読み上げ内容の確認手段 | P1 | `DONE` | `src/pages/talks.astro`, `src/pages/slides/[slug].astro`, `src/components/slides/`, `scripts/` |
| [`TASK-035`](#task-035) | スライド画面で読み上げ内容をプレビューする機能 | P1 | `DONE` | `src/pages/slides/[slug].astro`, `src/components/slides/srPreview.ts` |
| [`TASK-036`](#task-036) | 既知の脆弱性がある依存パッケージの更新 | P0 | `DONE` | `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `scripts/csp-headers.mjs`, `src/pages/og/[slug].png.ts` |
| [`TASK-037`](#task-037) | APIとOGP画像のサーバー側キャッシュ（CDNキャッシュ回避への対策） | P1 | `DONE` | `src/utils/responseCache.ts`, `src/pages/api/`, `src/pages/og/[slug].png.ts` |
| [`TASK-038`](#task-038) | GA4の応答遅延への対策と計測ログの追加 | P1 | `DONE` | `src/utils/ga4Runner.ts`, `src/utils/ga4.ts`, `src/utils/responseCache.ts`, `src/pages/api/pv/` |
| [`TASK-039`](#task-039) | 色トークンの DTCG Resolver 化（Terrazzo） | P2 | `DONE` | `tokens/`, `terrazzo.config.mjs`, `src/styles/`, `src/pages/og/[slug].png.ts` |
| [`TASK-040`](#task-040) | 執筆中スライドの500エラー修正 | P0 | `DONE` | `src/content/talks/2026-12-23-year-of-thinking-about-value.mdx` |
| [`TASK-041`](#task-041) | 開発時の500エラー原因表示 | P1 | `DONE` | `src/pages/500.astro`, `tests/`, `README.md` |
| [`TASK-042`](#task-042) | 発表者画面と聴衆画面の連動修正 | P0 | `DONE` | `src/pages/slides/[slug].astro`, `tests/e2e/slides-sync.spec.ts` |

---

## 🚫 意図的に見送った改善 (Won't Fix / Deferred)

以下は技術品質監査（2026-09-26）で検出されたが、費用対効果・技術的制約・コンテンツ依存の理由で対応を見送った項目です。AIエージェントはこれらを新規タスクとして提案しないでください。状況が変わった場合はオーナーが判断します。

| 項目 | 見送り理由 |
| :-- | :-- |
| Highcharts interop由来の`any`完全除去 | HighchartsのCJS/ESMデフォルトエクスポート差異やコールバック内の`this`型がライブラリ側で未解決。`as any`を外すと型エラーになり、型安全性の実質的な改善にならない。ライブラリの型定義更新を待つ。 |
| Biomeフォーマッター有効化 | 既存コードベースと設定（インデント・改行位置）の差分が65ファイルに及び、差分ノイズがgit blameを壊す。段階的に有効化するか、新規ファイルのみ適用する方が現実的だが、現時点では優先度が低い。 |
| 非記事ページの共通OG画像生成 | satoriで動的OG画像を生成する仕組みは記事ページに存在するが、about/talks/tagsなど固定ページ用の汎用テンプレートを作る工数に対して共有頻度が低い。必要になったら対応する。 |
| SSRスライドのsitemap対応 | スライドはSSRルート（`prerender = false`）のためAstroのsitemapインテグレーションが自動収集しない。手動でsitemapエントリを追加できるが、スライドの公開本数が少なく、検索流入の優先度も低い。 |
| APIレート制限の導入 | Vercel Serverless Functionsには暗黙のレート制限がある。個人サイトの規模ではアプリケーション層での追加制限は過剰。トラフィックが増えた場合はVercel WAFやEdge Middlewareで対応する。 |
| 記事画像のalt属性を画像固有の説明にする | 現在は記事タイトルをフォールバックにしている。画像ごとの適切なaltはMarkdown執筆時に著者が記述するもので、コードでの自動化には限界がある。執筆ガイド（docs/article-workflow.md）で推奨する方針。 |
| `noExplicitAny`ルールの有効化 | Highcharts interopとHighcharts React Officialの型制約で、現時点では`any`を完全に排除できない。上記の`any`完全除去と同じ理由。 |
| GitHub ActivityのHighcharts統一 | 現在の独自SVGはGitHubの草カラーを忠実に再現しており、Highchartsへの置換は視覚的メリットが薄い。バンドルサイズも独自SVGの方が軽い。 |

---

## 📋 Task Template (新規タスク追加用)

```markdown
### [TASK-XXX] タスク名
- Status: TODO
- Priority: P1
- Target Files: `src/...`
- Verification Command: `pnpm build`
- User Context: なぜ作るのか、背景意図など
- Specifications:
  - [ ] 具体的仕様1
  - [ ] 具体的仕様2
- Acceptance Criteria:
  - [ ] 検証可能な完了条件1
```

---

## 🚀 Active Tasks

### [TASK-042] 発表者画面と聴衆画面の連動修正
- Status: `DONE`
- Completed: 2026-12-23
- Priority: P0
- Target Files: `src/pages/slides/[slug].astro`, `tests/e2e/slides-sync.spec.ts`
- Verification Command: `pnpm test slides-sync`（全画面も含める場合は `--headed` を付ける）
- User Context: 発表者ウィンドウとフルスクリーンのウィンドウの連動が使えなくなっていた。
- Acceptance Criteria:
  - [x] 発表者画面がタブではなく別ウィンドウで開く。
  - [x] スライド送りが双方向に連動する（聴衆画面が全画面のときも含む）。
  - [x] 発表者画面で View Transition の重複エラーが出ない。

### [TASK-041] 開発時の500エラー原因表示
- Status: `DONE`
- Completed: 2026-12-22
- Priority: P1
- Target Files: `src/pages/500.astro`, `tests/`, `README.md`
- Verification Command: 開発サーバーでの例外表示と本番ビルドの確認
- User Context: ローカル開発時に500ページだけが表示され、原因がわかりにくい。
- Acceptance Criteria:
  - [x] 開発時の例外で原因や発生箇所を確認できる。
  - [x] 本番の500ページに例外の詳細を表示しない。

---

### [TASK-040] 執筆中スライドの500エラー修正
- Status: `DONE`
- Completed: 2026-12-23
- Priority: P0
- Target Files: `src/content/talks/2026-12-23-year-of-thinking-about-value.mdx`
- Verification Command: 対象スライドへのHTTPリクエスト
- User Context: 執筆中のスライドで500エラーが発生した。スライドの修正は執筆中のため未コミット。
- Progress (2026-12-23): 画像の不正な識別子と不足していた終了タグを修正し、HTTP 200とAstroビルドを確認。
- Acceptance Criteria:
  - [x] スライドが正常に表示される。

---

### [TASK-038] GA4の応答遅延への対策と計測ログの追加
- Status: `DONE`
- Completed: 2026-11-30
- Priority: P1
- Target Files: `src/utils/ga4Runner.ts`, `src/utils/ga4.ts`, `src/utils/responseCache.ts`, `src/pages/api/pv/`
- Verification Command: `pnpm test:unit && pnpm build && pnpm test`
- User Context: 本番の GA4 API で、12〜18秒の遅延と30秒のタイムアウトが断続的に起きた。どの処理が遅いかは未特定のため、利用者の待ち時間を抑えながら、原因を調べられるログを残す。
- Specifications:
  - [x] GA4 への接続と認証を関数インスタンス内で使い回し、失敗した接続は捨てる
  - [x] 接続・認証・問い合わせ全体の待ち時間を8秒に制限する
  - [x] 取得に失敗したら24時間以内の前回データを返し、なければ取得できなかったことを示す応答を返す
  - [x] 処理ごとの時間を `ga4_report` イベントとして記録し、トークンや問い合わせの内容は含めない
- Acceptance Criteria:
  - [x] 認証が止まっても約8秒で応答し、次の取得では新しい接続を使うこと
- Follow-up: デプロイ後に遅延が起きたら、Vercel のログで `ga4_report` を検索し、`stageMs` と `failedStage` から原因を調べる

---

### [TASK-036] 既知の脆弱性がある依存パッケージの更新
- Status: `DONE`
- Completed: 2026-11-30
- Priority: P0
- Target Files: `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `scripts/csp-headers.mjs`, `src/pages/og/[slug].png.ts`
- Verification Command: `pnpm audit --prod && pnpm build && pnpm test`
- User Context: 2026-11-30 のセキュリティ確認で `pnpm audit --prod` が83件を報告した。サーバーで動く `@grpc/grpc-js` と `sharp` を優先し、表示を変えずに更新する。
- Result: `pnpm audit --prod` の警告は83件から3件になった。残りの `path-to-regexp`・`glob`・`minimatch` は上流の固定やメジャー更新が必要なため、上流の更新を待つ
- Specifications:
  - [x] `@grpc/grpc-js` を 1.14.5 以上、`sharp` を 0.35.5 以上にする
  - [x] `astro`・`highcharts`・`satori` などを修正済みのバージョンにする
- Acceptance Criteria:
  - [x] lint・型チェック・ビルド・テストが通ること
  - [x] グラフと OGP 画像の表示が崩れていないこと

---

### [TASK-037] APIとOGP画像のサーバー側キャッシュ（CDNキャッシュ回避への対策）
- Status: `DONE`
- Completed: 2026-11-30
- Priority: P1
- Target Files: `src/utils/responseCache.ts`, `src/pages/api/`, `src/pages/og/[slug].png.ts`
- Verification Command: `pnpm test:unit && pnpm build && pnpm test`
- User Context: URL のクエリを変えると CDN キャッシュを外れ、毎回 GA4・GitHub への問い合わせや画像生成が走る。アプリ層のレート制限は見送り方針のままとし、同じ結果を関数インスタンス内で使い回して負荷を抑える。
- Specifications:
  - [x] レスポンスを `s-maxage` と同じ期間メモリに保持し、同時リクエストの処理を1回にまとめる
  - [x] キャッシュのキーにクエリなどの任意の入力を使わず、件数を公開記事の数に抑える
- Acceptance Criteria:
  - [x] クエリを変えて連続で呼んでも、同じインスタンスでは外部APIの呼び出しや画像生成が1回で済むこと

---

### [TASK-027] CSPをReport-OnlyからEnforceへ移行
- Status: `IN_PROGRESS`
- Progress (2026-11-21): ビルド後に `scripts/csp-headers.mjs` が全インラインスクリプトの sha256 を集め、`.vercel/output/config.json` に enforce の CSP を書き込む方式で実装済み（ClientRouter 非対応の Astro 組み込み CSP は使わない）。ローカルで Build Output を再現したサーバーで全56ページ＋SSRスライドを巡回し、インラインスクリプトの違反0件を確認。残りは本番デプロイ後の Console 確認のみ
- Priority: P1
- Target Files: `vercel.json`, `scripts/csp-headers.mjs`, `astro.config.mjs`, `package.json`
- Verification Command: 本番デプロイ後にブラウザDevToolsのConsoleでCSP違反がないことを確認
- User Context: 現在CSPはReport-Onlyで実害を防いでいない。unsafe-inlineの除去とenforceで実効的なXSS防御にする。
- Specifications:
  - [x] `script-src`から`unsafe-inline`を除去し、nonceまたはhash方式へ移行する
  - [x] `unsafe-eval`を除去する（Highcharts等が要求する場合は個別hash対応）
  - [x] Report-Onlyを外してenforceモードにする
  - [ ] GA4・Vercel Analytics・Speed Insightsの読み込みが引き続き動作すること
- Acceptance Criteria:
  - [ ] CSPがenforceモードで全ページ正常表示されること
  - [ ] ブラウザConsoleにCSP違反が出ないこと

---

### [TASK-028] E2E / Integration テストの導入
- Status: `IN_PROGRESS`
- Progress (2026-11-21): Playwright Test で主要ページ・API のテスト（11件）と CI の e2e ジョブを追加済み。残りは GitHub のブランチ保護で `e2e` を必須チェックにする設定のみ（リポジトリ設定のためユーザー作業）
- Priority: P1
- Target Files: `tests/`, `package.json`, `.github/workflows/ci.yml`, `playwright.config.ts`
- Verification Command: `pnpm test`
- User Context: 現在テストが一切なく、修正による不具合を検知できない。主要画面の表示とAPI応答を自動検証する。
- Specifications:
  - [x] Playwright（またはVitest + happy-dom）を導入する
  - [x] トップページ・記事詳細・About・Talks の基本表示テスト
  - [x] PV API・note API のレスポンス形式テスト
  - [x] CIパイプラインにテスト実行を追加する
- Acceptance Criteria:
  - [x] `pnpm test` で主要ページとAPIの正常性が検証されること
  - [ ] CIでテスト失敗時にPRがブロックされること

---

### [TASK-029] Content Collectionsの日付形式・slug重複検証
- Status: `DONE`
- Completed: 2026-11-21
- Priority: P2
- Target Files: `src/content.config.ts`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 日付が単なるstringで形式揺れや未来日を検出できない。slugの重複もビルド時に気付けない。
- Specifications:
  - [x] `date`をYYYY-MM-DD形式のrefineバリデーションにする
  - [x] `updatedDate`にも同じバリデーションを適用する
  - [x] slugの重複をビルド時に検出する仕組みを入れる
- Acceptance Criteria:
  - [x] 不正な日付形式の記事がビルドエラーになること
  - [x] 型検査とビルドが成功すること

---

### [TASK-030] 記事画像のastro:assetsレスポンシブ最適化
- Status: `DONE`
- Completed: 2026-11-21
- Priority: P2
- Target Files: `src/pages/posts/[slug].astro`, `src/components/CustomImage.astro`
- Verification Command: `pnpm build` でWebP/AVIF出力を確認
- User Context: 記事先頭画像が生画像のまま配信されており、モバイルで不要に大きいサイズを読み込んでいる。
- Specifications:
  - [x] サムネイル画像を`astro:assets`の`<Image>`コンポーネントで出力する
  - [x] 適切なsrcsetとsizesを設定する
  - [x] WebP/AVIF自動変換を有効にする
- Acceptance Criteria:
  - [x] ビルド出力に最適化済み画像が含まれること
  - [x] LCPスコアが悪化しないこと

---

### [TASK-031] 記事ページのインラインスクリプト分割
- Status: `DONE`
- Completed: 2026-11-21
- Priority: P2
- Target Files: `src/pages/posts/[slug].astro`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 画像拡大・脚注ポップオーバー・コピー・figureなど300行超のインラインスクリプトが1ファイルに集中し、保守しにくい。
- Specifications:
  - [x] 画像拡大ダイアログを独立モジュールへ抽出する
  - [x] 脚注ポップオーバーを独立モジュールへ抽出する
  - [x] ページ側は初期化呼び出しのみにする
- Acceptance Criteria:
  - [x] posts/[slug].astroのscriptタグが100行以下になること
  - [x] 全機能が遷移前後で動作すること

---

### [TASK-033] サイト全体のFX（CRT装飾）機能の削除
- Status: `DONE`
- Completed: 2026-11-02
- Priority: P1
- Target Files: `src/layouts/BaseLayout.astro`, `src/styles/global.css`, `src/components/CRTOverlay.astro`, `src/components/AmbientGlow.astro`
- Verification Command: `pnpm build`
- User Context: CRT風の装飾とFXトグルが閲覧の邪魔になるため、機能ごと削除する（TASK-005 / TASK-012 / TASK-014 の撤回）。
- Specifications:
  - [x] CRTOverlay コンポーネントとヘッダーの FX トグルを削除する
  - [x] `data-fx` / `data-crt` 属性と localStorage の `site-fx` 参照を削除する
  - [x] CRT 用 CSS 変数・トグルスタイル・未使用の `.crt` / `crt-pulse` を削除する
  - [x] AmbientGlow は従来の FX: OFF 相当の濃さ（opacity 0.15）に固定する
- Acceptance Criteria:
  - [x] `src/` 配下に FX / CRT 関連のコードが残っていないこと
  - [x] `pnpm build` が成功すること

---

### [TASK-034] talks・スライドのa11y修正と読み上げ内容の確認手段
- Status: `DONE`
- Completed: 2026-11-02
- Priority: P1
- Target Files: `src/pages/talks.astro`, `src/pages/slides/[slug].astro`, `src/components/slides/`, `src/styles/global.css`, `scripts/`
- Verification Command: `pnpm a11y:talks`
- User Context: axe と アクセシビリティツリーでの調査結果に基づき、コントラストと読み上げの問題を修正する。読み上げ内容は、スクリーンリーダー利用者でなくても確認できる手段を用意する。
- Specifications:
  - [x] ライトテーマの `--color-accent-2` をコントラスト比 4.5:1 以上にする
  - [x] SlideAscii（ASCII 背景）を読み上げ対象から外す
  - [x] スライド切り替え時に「n / 総数 見出し」を aria-live で通知する
  - [x] スライドのリストマーカー（▸ など）を読み上げ対象から外す
  - [x] スライドページに視覚的に非表示の h1（デッキタイトル）を置く
  - [x] talks 一覧のカードリンク名をタイトルのみにし、Upcoming / Archive を h2 にする
  - [x] 操作ボタンの記号・言語、新規タブで開くリンクの通知を整える
  - [x] axe 検査と読み上げ内容（アクセシビリティツリー）の書き出しを行うスクリプトを追加する
- Acceptance Criteria:
  - [x] talks 一覧と全スライドで axe の serious 以上の違反が 0 件であること（両テーマ）
  - [x] 読み上げ内容をテキストで確認できること

---

### [TASK-039] 色トークンの DTCG Resolver 化（Terrazzo）
- Status: `DONE`
- Completed: 2026-11-30
- Priority: P2
- Target Files: `tokens/`, `terrazzo.config.mjs`, `src/styles/`, `src/pages/og/[slug].png.ts`, `tests/unit/tokens.test.ts`
- Verification Command: `pnpm tokens:check && pnpm test:unit && pnpm build`
- User Context: 別媒体に書いた DTCG の動向記事に関連する技術を、このサイトで試したい。
- Specifications:
  - [x] 色と影を DTCG 2025.10 形式で定義し、ダーク・ライトを Resolver の `theme` modifier で切り替える
  - [x] Terrazzo で CSS 変数と OG 画像用の TypeScript 定数を生成する
  - [x] CI で生成物の更新漏れを検出する
  - [x] 試した結果を `docs/research/dtcg-resolver-trial.md` に残す
- Acceptance Criteria:
  - [x] 両テーマの色と影（28個）の計算値が変更前と一致すること
  - [x] 両テーマのコントラスト比をユニットテストで検査すること

---

### [TASK-035] スライド画面で読み上げ内容をプレビューする機能
- Status: `DONE`
- Completed: 2026-11-02
- Priority: P1
- Target Files: `src/pages/slides/[slug].astro`, `src/components/slides/srPreview.ts`
- Verification Command: `pnpm build`
- User Context: 読み上げ内容を、スクリーンリーダーを使う人も使わない人も Web サイト上で確認できるようにしたい（TASK-034 のレポート出力に加えて）。
- Specifications:
  - [x] 聴衆画面に「読み上げ内容」トグルボタン（aria-pressed）を置く
  - [x] 表示中スライドの読み上げ内容（役割と名前）を読み上げ順にパネルへ表示する
  - [x] スライド切り替え時の通知文もあわせて表示する
  - [x] 開閉状態を localStorage に保存する（使えない環境では保存しない）
- Acceptance Criteria:
  - [x] スライドを送るとプレビューが追従すること
  - [x] パネルを開いた状態で axe の違反が 0 件であること

---

### [TASK-032] アクセシビリティ実測と残課題の修正（Lighthouse・axe）
- Status: `IN_PROGRESS`
- Progress (2026-11-21): axe は `pnpm a11y:pages` で主要8ページ×両テーマの違反0件を確認済み。Lighthouse 計測のみ未実施（Lighthouse CLI 未導入のため）
- Priority: P2
- Target Files: `src/styles/global.css`, `src/components/`
- Verification Command: Lighthouse Accessibility 90点以上
- User Context: Biome lintのa11y警告がwarn止まりで放置されている。muted textのコントラスト比、SVGタイトル、セマンティック要素の使い分けを実測ベースで修正する。
- Specifications:
  - [ ] 主要ページのLighthouse Accessibilityスコアを計測する
  - [x] axe DevToolsで検出された違反を修正する
  - [x] ダークテーマのmuted textコントラストを4.5:1以上にする
  - [x] 装飾SVGに適切なaria-hidden / titleを付ける
- Acceptance Criteria:
  - [ ] 主要ページのLighthouse Accessibilityが90点以上であること
  - [x] axeで critical / serious の違反が0件であること

---

### [TASK-026] 性能・保守性の改善（Island遅延化・外部記事統合・型安全性）
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P2
- Target Files: `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/posts/[slug].astro`, `src/utils/note.ts`, `src/utils/externalPosts.ts`, `src/pages/api/note/posts.ts`, `src/utils/treemapUtils.ts`, `src/components/PostSearch.tsx`, `src/components/TalkSearch.tsx`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 初期ロードの軽量化、重複コードの削除、型安全性の向上で保守性を高める。
- Specifications:
  - [x] client:loadをclient:idle/client:visibleへ変更する
  - [x] note.tsとexternalPosts.tsの重複fetchNotePosts実装を統合する
  - [x] サブコンポーネントとTreemapユーティリティのany型を除去する
- Acceptance Criteria:
  - [x] note.tsが削除され、API RouteがexternalPosts.tsを使うこと
  - [x] any型が6箇所以上削減されること
  - [x] 型検査とビルドが成功すること

---

### [TASK-025] 第2段階の残り（reduced-motion・更新日対応）
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P1
- Target Files: `src/components/QuadtreeThumbnail.tsx`, `src/content.config.ts`, `src/components/ArticlePerformance.tsx`, `src/pages/posts/[slug].astro`, `src/layouts/BaseLayout.astro`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: Canvas系アニメーションのreduced-motion対応と、古い技術記事の鮮度判断を可能にする更新日フィールドを追加する。
- Specifications:
  - [x] Quadtreeアニメーションをprefers-reduced-motionで抑制する
  - [x] Content CollectionsにupdatedDateフィールドを追加する
  - [x] 記事パフォーマンスカードに更新日を表示する
  - [x] JSON-LDとOGPに更新日を反映する
- Acceptance Criteria:
  - [x] reduced-motion設定時にQuadtreeアニメーションが即完了すること
  - [x] updatedDateを持つ記事でUpdated行が表示されること
  - [x] 型検査とビルドが成功すること

---

### [TASK-024] Biome lint と GitHub Actions CI の導入
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P0
- Target Files: `biome.json`, `.github/workflows/ci.yml`, `package.json`
- Verification Command: `pnpm lint && pnpm exec astro check && pnpm build`
- User Context: 修正による不具合を自動検知できる品質ゲートを導入する。
- Specifications:
  - [x] Biomeでlintを導入し、コードベースに合ったルール設定を行う
  - [x] GitHub Actions CIでlint・型検査・ビルドを自動実行する
  - [x] package.jsonにlintスクリプトを追加する
  - [x] 既存コードのlintエラーを解消する
- Acceptance Criteria:
  - [x] pnpm lintがエラー0で通ること
  - [x] 型検査とビルドが成功すること

---

### [TASK-022] API防御の強化（slug検証・タイムアウト・エラーログ安全化）
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P0
- Target Files: `src/pages/api/pv/[slug].ts`, `src/pages/api/github/contributions.ts`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 公開APIに対するslugインジェクションを防ぎ、外部API通信のハングを回避し、エラーログから上流レスポンスが漏れないようにする。
- Specifications:
  - [x] `/api/pv/[slug]`のslugを英数字・ハイフン・アンダースコアに制限し、長さ上限を設ける
  - [x] GitHub API fetchにタイムアウトを追加する
  - [x] エラーログから上流レスポンス本文を除外する
- Acceptance Criteria:
  - [x] 不正なslugが400で拒否されること
  - [x] GitHub API通信が10秒以内にタイムアウトすること
  - [x] エラーログにレスポンス本文が含まれないこと
  - [x] 型検査とビルドが成功すること

---

### [TASK-023] SEO基盤の整備（canonical・description・OGP・JSON-LD）
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P1
- Target Files: `src/layouts/BaseLayout.astro`, `src/pages/posts/[slug].astro`, `src/pages/index.astro`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 検索エンジンとSNS共有での表示品質を向上させ、個人サイトとしての認知を高める。
- Specifications:
  - [x] 全ページにcanonical URLを追加する
  - [x] 記事ページにexcerptベースのdescriptionを設定する
  - [x] OGPを充実させる（og:type、article:published_time、og:site_name、locale）
  - [x] トップページにWebSite+Person、記事にBlogPostingのJSON-LDを追加する
- Acceptance Criteria:
  - [x] 全ページのHTMLにcanonicalタグが出力されること
  - [x] 記事ページのmeta descriptionが記事固有の内容になること
  - [x] 型検査とビルドが成功すること

---

### [TASK-021] 共通アクセシビリティ基盤の改善
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P1
- Target Files: `src/layouts/BaseLayout.astro`, `src/styles/global.css`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 装飾性を維持しながら、キーボード操作、文字拡大、動きに敏感な利用者、狭い画面での基本的な使いやすさを改善する。
- Specifications:
  - [x] 本文スキップリンクと現在地通知を追加する
  - [x] 操作要素の共通フォーカス表示と44px相当のタップ領域を設ける
  - [x] モバイル文字拡大を許可する
  - [x] prefers-reduced-motion時にページ・テーマ・装飾アニメーションを抑制する
  - [x] muted textのコントラストを通常文字の基準へ近づける
- Acceptance Criteria:
  - [x] キーボードで本文へ直接移動でき、現在ページとフォーカス位置を判別できること
  - [x] OSの動きを減らす設定で主要アニメーションが実質停止すること
  - [x] 320px幅でもヘッダー操作が収まる設計であること
  - [x] 型検査とビルドが成功すること

---

### [TASK-020] サイトの位置づけをポートフォリオから個人サイトへ変更
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P1
- Target Files: `README.md`, `AGENTS.md`, `docs/article-workflow.md`, `package.json`, `src/consts.ts`, `src/layouts/BaseLayout.astro`, `src/pages/rss.xml.ts`, `src/pages/feed.json.ts`, `src/pages/api/github/contributions.ts`, `src/utils/externalPosts.ts`, `src/utils/note.ts`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 営業・採用向けポートフォリオではなく、AstroやHighchartsを試しながら学習・実験・情報発信を行う個人サイトとして運営する。
- Specifications:
  - [x] サイト名・説明・Feedを個人サイト表現へ変更する
  - [x] READMEとエージェント規約を現在の目的・Astro 7構成へ更新する
  - [x] 実行時識別子を個人サイト名へ変更し、インフラ固有IDや過去記事は維持する
  - [x] `/me`と`/about`の規約不一致を解消する
- Acceptance Criteria:
  - [x] 現行サイト説明に営業用ポートフォリオという位置づけが残らないこと
  - [x] 歴史的記事・タグ・ADR・既存GA4互換処理・インフラIDは変更されないこと
  - [x] 型検査とビルドが成功すること

---

### [TASK-019] 秘密情報ファイルの誤コミット防止
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P0
- Target Files: `.gitignore`
- Verification Command: `git check-ignore -v --no-index .env.local .npmrc auth.json storageState.json private.pem .mise.local.toml`
- User Context: ローカル認証情報やブラウザ状態ファイルを誤ってGitへ追加する事故を防ぎ、値を持たない環境変数テンプレートだけ共有可能にする。
- Specifications:
  - [x] `.env*`を包括的に除外し、`.env.example`だけ許可する
  - [x] npm・鍵・認証・ブラウザ状態・ローカルmise設定を除外する
- Acceptance Criteria:
  - [x] 代表的な秘密情報ファイルがGitのignore対象になること
  - [x] `.env.example`を必要に応じて追跡できること

---

### [TASK-018] スライド画面のClientRouterライフサイクル対応
- Status: `DONE`
- Completed: 2026-09-26
- Priority: P0
- Target Files: `src/pages/slides/[slug].astro`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: ClientRouterでスライドへ再訪した場合も操作を初期化し、離脱後にキー操作・タイマー・ウィンドウ間同期が残らないようにする。
- Specifications:
  - [x] `astro:page-load`ごとにスライドUIを初期化する
  - [x] `astro:before-swap`でイベント・タイマー・BroadcastChannelを破棄する
  - [x] ポインター送信のrequestAnimationFrameとidle timerを破棄する
  - [x] 遷移途中の非同期処理が旧DOMを更新しないようにする
- Acceptance Criteria:
  - [x] スライドから離脱後に矢印キー・Spaceが横取りされないこと
  - [x] 同じスライドへ再訪して操作を再開できること
  - [x] タイマーとBroadcastChannelが離脱時に停止すること
  - [x] 型検査とビルドが成功すること

---

### [TASK-017] ダッシュボード数値の信頼性改善
- Status: `DONE`
- Completed: 2026-09-25
- Priority: P0
- Target Files: `src/pages/about.astro`, `src/components/PostBurndown.tsx`, `src/pages/index.astro`, `src/components/ArticleTreemap.tsx`, `src/components/ArticlePerformance.tsx`, `src/components/PopularPosts.tsx`, `src/components/PVTimeline.tsx`, `src/pages/api/pv/`, `src/types/pv.ts`
- Verification Command: `pnpm exec astro check && pnpm build`
- User Context: 個人サイトの活動ダッシュボードとして、投稿数やPVが実値・デモ・障害時で誤認されず、集計期間と対象が分かる状態にする。
- Specifications:
  - [x] 外部記事の二重取得・二重計上を解消する
  - [x] 未来日・未来月を現在の投稿実績へ含めない
  - [x] PV APIの実データ・デモ・障害をUIで区別する
  - [x] PVの集計期間と対象を画面に明示する
- Acceptance Criteria:
  - [x] 同じ外部記事が投稿数へ重複計上されないこと
  - [x] 表示中の実績線と合計・達成判定が同じ期間を使うこと
  - [x] ダミー値や障害時の値が実PVとして表示されないこと
  - [x] 型検査とビルドが成功すること

---

### [TASK-016] Astro 7 と関連 Integration へのメジャーアップデート
- Status: `DONE`
- Completed: 2026-09-25
- Priority: P0
- Target Files: `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `astro.config.mjs`
- Verification Command: `pnpm exec astro check && pnpm build && pnpm audit --prod --audit-level=critical`
- User Context: 個人サイトとしてAstroやHighchartsを使って学習・情報発信を続ける土台を安全に保つため、監査で検出されたAstro 6系の脆弱性を解消し、Astro 7へ更新する。
- Specifications:
  - [x] Astro本体と公式IntegrationをAstro 7互換バージョンへ更新する
  - [x] 既存のremark/rehype処理をAstro 7でも維持する
  - [x] Node・pnpmの実行環境を再現可能にする
  - [x] pnpm 11で無視されるsupportedArchitectures設定を移行する
- Acceptance Criteria:
  - [x] Astro 7系でContent Collections・MDX・React Islands・Vercel adapterがビルドできること
  - [x] Markdownの見出しアンカー、外部リンク、改行処理が維持されること
  - [x] critical脆弱性が解消されること

---

### [TASK-001] CLS 改善 — client:only 要素の高さ予約とサムネイル SSR 化
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P0
- Target Files:
  - `src/pages/posts/[slug].astro`
  - `src/components/QuadtreeThumbnail.tsx`
  - `src/pages/index.astro`
  - `src/components/ArticleTreemap.tsx`
  - `src/components/PopularPosts.tsx`
- Verification Command: `pnpm build`
- User Context: CLS 0.23 の主因である client:only 要素のハイドレーション前後のガタつきをなくし、RES を向上させたい。
- Specifications:
  - [x] サムネイルを SSR で `<img>` (`fetchpriority="high"`, `decoding="async"`) として静的出力し、`QuadtreeThumbnail` はその上に absolute 重ねに変更
  - [x] `.article-thumbnail-wrapper` に `aspect-ratio` を予約
  - [x] トップページの Treemap カードに CSS で min-height を予約
  - [x] 記事ページのサイドバー `.sidebar-graph-wrapper` に高さ予約
  - [x] `PopularPosts.tsx` のスケルトン高さを実リスト高（約55px × 5 + Source行）に一致させる
  - [x] 本番デプロイ後の Speed Insights / Lighthouse で数値観察（PerformanceObserver 実測で CLS = 0 を確認）
- Acceptance Criteria:
  - [x] 記事ページ初回ロードでサムネイル出現による本文押し下げが発生しないこと
  - [x] トップページで Treemap ロード前後にセクションが動かないこと
  - [x] Lighthouse(デスクトップ)で CLS < 0.1 になること（実測 CLS: 0）

---

### [TASK-002] note アカウント記事のフォーク連携
- Status: `DONE`
- Completed: 2026-09-12
- Priority: P1
- Target Files:
  - `src/utils/externalPosts.ts`
  - `src/pages/about.astro`
  - `src/pages/index.astro`
  - `src/components/ExternalPosts.tsx`
  - `src/data/external-posts.json`
- Verification Command: `pnpm build`
- User Context: 会社メンバーとして note に公開しているブログ（`https://note.com/tender_hyssop572/rss`）も `/about` の投稿数カウントおよび一覧に含めたい。
- Specifications:
  - [x] note の RSS (`https://note.com/tender_hyssop572/rss`) から記事一覧を取得
  - [x] `/about` の投稿数カウントに note 投稿を加算
  - [x] 既存の note 投稿表示と重複しないように調整
- Acceptance Criteria:
  - [x] `/about` で note の記事が正しく集計・表示されること
  - [x] 記事データに重複が生じないこと
  - [x] ビルドエラーおよび SSR 実行時エラーが発生しないこと

---

### [TASK-003] 読了プログレスの Scroll-driven Animations 実装
- Status: `WONT_DO`
- Decision Date: 2026-09-12
- Reason for Rejection:
  - `scaleX` によるドットの伸縮で間隔が不均一になり、モアレ・チラつきが発生して視覚品質を著しく損ねた。
  - そもそもブラウザ標準のスクロールバーが同様の機能・価値を十分に提供しており、画面上に重複する進捗バーを配置する必要性・価値がないと判断。コードをリバートして撤去。
- Priority: P1
- Target Files: `src/pages/posts/[slug].astro`

---

### [TASK-004] saturn.obj のメッシュ削減または glTF/Draco 圧縮
- Status: `DONE`
- Completed: 2026-09-12
- Priority: P2
- Target Files:
  - `public/models/saturn.obj`
- Verification Command: `pnpm build`
- User Context: 823KB のテキスト OBJ がトップページの転送量を圧迫しているため軽量化したい（2026-07-09 監査 Issue 11 残項目）。
- Specifications:
  - [x] 冗長な法線 (`vn` 14,000行) とテクスチャ座標 (`vt` 4,000行) を削除
  - [x] リングの同心円メッシュを適切な解像度（36セグメント）に最適化
  - [x] 球体メッシュを ASCII レンダラーに最適な密度（16×24）に最適化
  - [x] 座標数値を小数点以下2桁に最適化
- Acceptance Criteria:
  - [x] 転送サイズが現状より大幅に削減（823KB → 15KB、gzip で約178.4KB削減）されること
  - [x] Canvas 上での土星の見た目・描画が破綻しないこと

---

### [TASK-005] CRTOverlay の完成 — RGBシャドウマスク（つぶつぶピクセルグリッド）
- Status: `DONE`
- Completed: 2026-09-13
- Priority: P2
- Target Files:
  - `src/components/CRTOverlay.astro`
  - `src/styles/global.css`
- Verification Command: `pnpm build`
- User Context: 単なる横縞ではなく、CRT実機の蛍光体マスク（アパーチャーグリル/シャドウマスク）特有の「RGBサブピクセルのつぶつぶ感」を純CSSで再現。文字可読性を阻害しない微細な直交RGBドットグリッドを実現。
- Specifications:
  - [x] 縦方向: 3pxピッチの微小RGBストライプ（赤 1px / 緑 1px / 青 1px）
  - [x] 横・縦スリット: 3px×3pxの遮光格子スリット（走査線＋ピクセル境界）
  - [x] テーマ別のブレンド・不透明度最適化（Dark: screen + multiply, Light: multiply）
- Acceptance Criteria:
  - [x] 参考画像のような本物のCRTの微小な「つぶつぶ感」が得られること
  - [x] 文字やカードがクリアに読め、モアレやチラつきが発生しないこと
  - [x] 画像読み込みゼロ・GPU負荷ゼロの純CSSで動作すること

---

### [TASK-006] ArticleTreemap の PV データ復活（Categorical / Sequential 切り替えUI）
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P2
- Target Files:
  - `src/components/ArticleTreemap.tsx`
  - `src/utils/treemapUtils.ts`
  - `src/pages/api/pv/treemap.ts`
- Verification Command: `pnpm build`
- User Context: ジャンル分け(categorical)とPV数マッピング(sequential)を混在させず、デフォルトはジャンル別、セグメンテッドコントロールでPVヒートマップ表示に切り替え可能にする。
- Specifications:
  - [x] API 側で文字数と PV データの両方を返すように調整
  - [x] デフォルト表示を categorical（ジャンル別・タグ固有色）に設定
  - [x] Highcharts Treemap の colorAxis sequential パレット（PV別フラット表示）を実装
  - [x] レトロフューチャーデザインのセグメンテッドコントロール（GENRE / PAGE VIEWS）を配置
  - [x] 各モードに応じた凡例・注記（タグ一覧 / カラーバー凡例）の動的切り替え
- Acceptance Criteria:
  - [x] セグメンテッドコントロールで2つの表示モードが滑らかに切り替わること
  - [x] デフォルトのジャンル別とPVヒートマップが直感的に識別できること
  - [x] PV API 取得失敗時もフォールバック表示できること

---

### [TASK-007] AsciiBackground の 404 ページへの適用（信号途絶演出）
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P2
- Target Files:
  - `src/components/AsciiBackground.tsx`
  - `src/pages/404.astro`
- Verification Command: `pnpm build`
- User Context: 背景 3D ASCII（土星モデル）を 404 ページへ流用。通信途絶（SIGNAL LOST）の世界観に沿って、信号が途絶えかけたチカチカ（flicker）する演出を適用する。（※ポインタ追従は不要と判断）
- Specifications:
  - [x] `404.astro` に AsciiBackground を配置
  - [x] 404 の `signal-flicker` アニメーションと連動した、不透明度の低い点滅・明滅演出を適用
  - [x] メインコンテンツの文字（404, SIGNAL LOST, メッセージ）の可読性を阻害しない z-index / opacity 調整
- Acceptance Criteria:
  - [x] 404 ページで世界観に沿った ASCII 土星の信号途絶演出が表示されること
  - [x] モバイル・デスクトップでリンク操作やテキストの可読性が維持されていること
  - [x] `pnpm build` でエラーが発生しないこと

---

### [TASK-008] SkillRadar の救出と GitHubActivity との統合
- Status: `BLOCKED`
- Priority: P2
- Target Files:
  - `src/pages/about.astro`
  - `src/data/goals.json`
  - `src/components/SkillRadar.tsx` (復元元: `git show a96ce29^:src/components/SkillRadar.tsx`)
- Verification Command: `pnpm build`
- User Context: ⚠️ **保留方針**: スキルの数値の根拠（実績や学習プロセス）となるブログ記事を執筆・公開してからでないと表示しない方針。前提となる記事の蓄積が完了するまで着手・提案しないこと。各軸に根拠（記事タグ数等）を持たせる構成を前提とする。
- Specifications:
  - [ ] `SkillRadar.tsx` を復元し、テーマ判定を `useTheme` フックに統一
  - [ ] `data/goals.json` に skills データを定義
  - [ ] 各軸ホバーで関連記事数などをツールチップ表示
- Acceptance Criteria:
  - [ ] レーダーチャートがテーマ連動して描画されること
  - [ ] 値の展開アニメーションが正常に動作すること

---

### [TASK-009] CSP (Content-Security-Policy) の段階導入
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P3
- Target Files:
  - `vercel.json`
- Verification Command: `pnpm build`
- User Context: セキュリティ強化のため CSP を導入したい。いきなりブロックすると機能破損の恐れがあるためレポートモードから始める。
- Specifications:
  - [x] `vercel.json` の headers に `Content-Security-Policy-Report-Only` を設定
  - [x] 必要ディレクティブ（script-src, style-src, font-src, connect-src 等）の精査
- Acceptance Criteria:
  - [x] コンソールに違反レポートが出ない（または予期されたレポートのみが出る）こと
  - [x] 既存機能（GA4, Vercel Analytics, Highcharts）に影響が出ないこと

---

### [TASK-010] モバイル表示時の ASCII 装飾の最適化・見え方改善
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P2
- Target Files:
  - `src/components/AsciiBackground.tsx`
  - `src/components/slides/SlideAsciiCanvas.tsx`
  - `src/styles/global.css`
  - `src/pages/404.astro`
  - `src/pages/index.astro`
- Verification Command: `pnpm build`
- User Context: スマートフォンなどの狭い画面幅（モバイルブラウザ）で表示した際、ASCII 装飾（背景の ASCII 3D や文字密度）の見え方やバランスを最適化したい。
- Specifications:
  - [x] モバイル端末の画面幅（〜480px）における ASCII フォントサイズ・解像度・行間（line-height）の調整
  - [x] ASCII キャンバスのスケール・カメラ距離・トリミングの最適化
  - [x] 本文コンテンツや Bento カードとの重なり・コントラスト調整
- Acceptance Criteria:
  - [x] モバイル表示時（幅375px〜430px）で ASCII 装飾が潰れたり見切れたりせず、美しく認識できること
  - [x] 画面の縦横比やスクロール時に不要なレイアウトシフトが発生しないこと

---

### [TASK-011] ブログ記事の脚注（Footnote）UI/UX 刷新（Popover 化と目次衝突の解消）
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P1
- Target Files:
  - `src/pages/posts/[slug].astro`
- Verification Command: `pnpm build`
- User Context: ブログ記事で脚注を使った際、Tufte 式サイドノートの右マージン押し出しによって右サイドバーの目次（TOC）と重なってしまい読めない問題、二重生成バグ、および目次の「Footnotes」が不発になる問題を解消し、モダンなポップオーバー UI に刷新したい。
- Specifications:
  - [x] `float: right; margin-right: -210px` による右サイドバー・目次（TOC）との物理的衝突を完全解消
  - [x] 脚注番号クリック/ホバーでその場に表示されるサイバー調ポップオーバーカード（ツールチップ）の実装
  - [x] 画面外はみ出し防止（Viewport 境界を考慮した配置）と外側クリック・Esc・再クリックによる閉じる挙動
  - [x] `astro:page-load` / `DOMContentLoaded` での二重生成・多重登録の防止ガード
  - [x] 記事末尾の `.footnotes` セクションの美化と目次「Footnotes」からのスムーズスクロール連携
- Acceptance Criteria:
  - [x] デスクトップ表示時、脚注番号を操作しても目次や右サイドバーと一切重ならないこと
  - [x] ポップオーバーがクリック/ホバーで滑らかに表示・消去され、注釈内容が読みやすいこと
  - [x] モバイルでも画面幅を崩さずに自然に表示されること
  - [x] ページ末尾の脚注一覧が綺麗にレイアウトされ、目次リンクおよび戻るリンク（`↩`）が機能すること

---

### [TASK-012] 視覚効果・装飾（FX / CRT）ON/OFF 切り替え機能（a11y 配慮）
- Status: `DONE`
- Completed: 2026-09-14
- Priority: P1
- Target Files:
  - `src/layouts/BaseLayout.astro`
  - `src/styles/global.css`
- Verification Command: `pnpm build`
- User Context: アナログテレビ風装飾（CRTOverlay: 縦横のRGBシャドウマスク・走査線）や視覚効果は世界観を演出する一方、可読性優先の読者や視覚過敏、a11yの観点からは文字の視認性を損ねるため、ヘッダーにトグルボタンを設置して手軽に ON/OFF できるようにしたい。また将来の装飾追加も見据えて汎用的な「FX」表現とし、切り替え時の幅ガタつきを完全解消したい。
- Specifications:
  - [x] ヘッダーに汎用的な `FX: ON` / `FX: OFF` 切り替えトグルボタンを追加（`role="switch"`, `aria-checked`）
  - [x] CSS Grid 重ね合わせテクニックにより、切り替え時（ON/OFF）のボタン幅伸縮・ガタつきを 0px に完全固定
  - [x] `document.documentElement` に `data-fx="on"` / `data-fx="off"` を付与し、`localStorage` で永続化
  - [x] 初回訪問時、OS の `prefers-reduced-motion: reduce` が有効な場合は自動的に `off` にフォールバック
  - [x] `data-fx="off"` 時に `.crt-shadow-mask` を完全非表示にし、高解像度かつクリアなテキスト表示を提供
  - [x] モバイル画面幅（〜375px）でもボタン同士が窮屈にならず綺麗に収まるヘッダー配置調整
- Acceptance Criteria:
  - [x] ボタンクリックで即座に視覚効果が ON/OFF 切り替わり、ボタン幅が 1px も伸縮しないこと
  - [x] OFF 時に走査線やRGBスリットが消え、文字がクッキリと読みやすくなること
  - [x] ページ遷移やブラウザ再読込を行っても設定状態が保持されること
  - [x] モバイル端末でもヘッダーのナビゲーションや各トグルボタンが崩れず操作できること

---

### [TASK-013] 脚注（Footnote）の戻りジャンプ位置の最適化（スクロール余白・文脈可視化・ハイライト）
- Status: `DONE`
- Completed: 2026-09-15
- Priority: P1
- Target Files: `src/pages/posts/[slug].astro`
- Verification Command: `pnpm build`
- User Context: 記事末尾の脚注から「↩（戻る）」リンクをクリックした際、本文中の上付き数字（脚注参照）の `scroll-margin-top` が未設定のため、固定ヘッダーの裏に隠れるか画面最上部に貼り付いてしまい、参照元の数字や前後の文脈が見えなくなる。数字より上の数行や画面中央付近にゆったり配置されるようスクロール位置を調整し、戻った位置がひと目でわかるハイライト演出を追加したい。
- Specifications:
  - [x] 本文中の脚注参照（`sup a[data-footnote-ref]`、`sup[id^="user-content-fnref-"]`、`[id^="user-content-fnref-"]`）に `scroll-margin-top: clamp(140px, 35vh, 280px)` を指定
  - [x] 脚注（↩）から戻ってきた際、該当の数字が画面中央〜やや上（前後の文章がしっかり視界に入る位置）にスクロールされること
  - [x] `:target` 疑似クラスおよびアニメーションを活用し、戻り先の数字が一目でわかるパルスハイライト演出を適用（約3秒で通常スタイルへ自然フェードアウト）
  - [x] 固定ヘッダーに数字や段落文頭が隠れないことを保証
  - [x] 記事末尾の脚注（`.footnotes`）テキスト色を `var(--color-text)` に変更し、ダークモードでも本文同等の高いコントラストと視認性を確保
- Acceptance Criteria:
  - [x] 脚注末尾の戻るボタン（↩）をクリックしたとき、本文の数字がヘッダーの下で隠れず、数行上の文章とともに視界内に収まること
  - [x] 戻り先の数字が視覚的にハイライトされ、どこに戻ったか迷わないこと
  - [x] パルスライトが約3秒で自然に元のスタイルへ戻ること
  - [x] ダークモード・ライトモード双方で脚注の文字が本文同様にクッキリ読みやすいコントラストであること
  - [x] デスクトップ・モバイル双方で自然なスクロール位置になること

---

### [TASK-014] CRTエフェクトの網羅的強化（画面湾曲・ベゼル・走査ビーム・ガラス反射・電源ON/OFF展開）
- Status: `DONE`
- Completed: 2026-09-15
- Priority: P1
- Target Files: `src/components/CRTOverlay.astro`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`
- Verification Command: `pnpm build`
- User Context: FX / CRT の ON/OFF 切替機能が備わったことで、可読性を損なわずに存分にこだわったレトロモニター演出が可能になった。画面の物理的湾曲、四隅のベゼルフレーム、ビネット減光、曲面ガラスの環境光反射、上から下へ巡回する走査ビーム、周辺部の色収差、電源ON/OFF展開演出など、思いつく限りのリアルなCRT演出を一通り試作・実装し、後から好みに応じて取捨選択・強度調整できるようにする（本文を汚す砂嵐・ノイズは除外）。
- Specifications:
  - [x] `CRTOverlay.astro` をマルチレイヤー構成に拡張（ベゼル湾曲フレーム、曲面ビネット、ガラスツヤ反射、走査ビーム、RGBアパーチャーグリル）
  - [x] 画面外周部にブラウン管特有の内側カーブとインセットシャドウによる「画面の湾曲」を美しく再現
  - [x] 上から下へゆっくり（約8〜10秒周期で）通過する電子ビーム（走査ビーム）のスイープ演出を追加
  - [x] 画面外周部にのみ生じる光学的な色収差（RGBフリンジ）を付与（中央本文はシャープなまま）
  - [x] トグル切り替え時に、水平線からパッと画面が展開／中心に収束するブラウン管電源ON/OFFアニメーションを実装
  - [x] 各エフェクトの強度・透明度・周期を CSS カスタムプロパティ（CSS変数）で一元管理し、調整や個別無効化を容易にする
  - [x] `data-fx="off"` 時には全エフェクトが瞬時に完全非表示になり、パフォーマンスやアクセシビリティを100%維持
- Acceptance Criteria:
  - [x] `FX: ON` 時に、画面湾曲・ベゼル・ビネット・走査ビーム・ガラス反射が自然に重なり、ヴィンテージCRTの臨場感が得られること
  - [x] 本文の文字を汚す砂嵐やグリッチノイズがなく、記事やコードが快適に読めること
  - [x] `FX: OFF` 切替時にすべて綺麗に消え、クッキリとした現代的表示に即座に復帰すること
  - [x] デスクトップ・モバイル双方でレイアウト崩れなく滑らかに動作すること

---

### [TASK-015] ブログ記事新規作成スクリプトの導入と執筆・画像管理ガイドラインの整備
- Status: `DONE`
- Completed: 2026-09-22
- Priority: P1
- Target Files:
  - `scripts/new-post.mjs`
  - `package.json`
  - `docs/article-workflow.md`
  - `README.md`
  - `AGENTS.md`
- Verification Command: `node scripts/new-post.mjs --help && pnpm build`
- User Context: 記事執筆頻度がたまにある程度であるため、画像の保管場所やMarkdown記法（図表自動ナンバリングなど）のルールを忘れやすい。コマンド1発でルール通りの雛形ファイルと画像フォルダを生成し、かつルールをドキュメント（README.md, docs/article-workflow.md, AGENTS.md）に体系化して人間・LLM双方から参照しやすくする。
- Specifications:
  - [x] `scripts/new-post.mjs` を作成し、タイトルやスラッグを渡して（または対話式で）`src/content/posts/YYYYMMDD_<slug>.md` および画像保管用フォルダ `src/content/posts/YYYYMMDD_<slug>/` を生成可能にする
  - [x] 生成される markdown には frontmatter（title, date, tags, draft: true）と画像記法ルール・キャプション記法のヒントコメントを埋め込む
  - [x] `package.json` の scripts に `"new:post": "node scripts/new-post.mjs"` を追加
  - [x] `docs/article-workflow.md` を最新仕様（新コマンド、画像フォルダ方針、CustomImage記法、公開フロー）に全面アップデート
  - [x] `README.md` に新コマンドおよび執筆・画像管理の基本ルールを追記
  - [x] `AGENTS.md` にブログ記事の作成ルール（命名規則、画像管理、コミット注意点など）を明記し、LLM協業時に確実に守られるようにする
- Acceptance Criteria:
  - [x] `pnpm new:post --help` が正常にヘルプを出力すること
  - [x] スクリプト実行により、指定した日付・タイトルの記事と画像フォルダが想定通りの構造で生成されること
  - [x] `pnpm build` がエラーなく通過すること
  - [x] README.md / docs/article-workflow.md / AGENTS.md に執筆・画像保管の仕組みが分かりやすく明記されていること

---

## ✅ Recent Done (直近完了タスク)

全完了タスクの完全な履歴ログは [docs/tasks-archive.md](docs/tasks-archive.md) を参照してください。

### [TASK-D01] フォント刷新 — Noto Sans JP 廃止・Outfit セルフホスト・和欧混植調整
- Status: `DONE`
- Completed: 2026-07-11
- Summary: 和文システムフォント化 + Outfit variable font セルフホストにより、Google Fonts 外部リクエストゼロ化・フォント由来の CLS を解消。

### [TASK-D02] OGP 画像をサイトの世界観に刷新 (satori の進化)
- Status: `DONE`
- Completed: 2026-07-11
- Summary: 計器盤フレーム・軌道リング・パンチカードドットを取り入れたミニダッシュボード風 OGP を動的生成化。Noto Sans JP フォント同梱。

### [TASK-D03] リポジトリ全体監査に基づく改善 14 件
- Status: `DONE`
- Completed: 2026-07-10
- Summary: 残骸コード・未使用依存削除、GA4 共通化、セキュリティヘッダー追加、three.js 遅延ロードなど 14 件の品質改善を実施。

---

## 💡 Notes & Ideas
記事ネタ、日常メモ、思考アイデアは [docs/ideas.md](docs/ideas.md) で管理しています。
