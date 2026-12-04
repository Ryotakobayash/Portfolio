# DTCG Resolver をこのサイトで試した記録

- 実施日: 2026-11-30
- 使ったもの: Terrazzo 2.11.0（`@terrazzo/cli` / `parser` / `plugin-css`）、DTCG 2025.10
- 関連: [DTCG キャッチアップレポート](./dtcg-catchup-2026.md)

## 構成

| ファイル | 役割 |
| --- | --- |
| `tokens/base.tokens.json` | テーマ共通の基準色（`palette.ink` / `palette.paper`） |
| `tokens/theme-dark.tokens.json` / `theme-light.tokens.json` | テーマごとの色と影 |
| `tokens/site.resolver.json` | base の set と `theme` modifier（既定は dark）をまとめる |
| `terrazzo.config.mjs` | 生成の設定 |
| `src/styles/generated/` | 生成物（CSS 変数と、OG 画像用の TypeScript 定数）。コミットする |

色を変えるときは `tokens/*.json` を編集し、`pnpm tokens:build` を実行する。色は `components` の値から出力しているので、`hex` も同じ色に揃える。生成物が古いままだと、CI の `pnpm tokens:check` が失敗する。

余白・書体などは `global.css` に残した。`lh` / `rlh` / `clamp()` / `pow()` を使っていて、DTCG の dimension（`px` と `rem`）では表せない値があるため。グラフの色も対象外で、各コンポーネントに直書きのまま。

## わかったこと

1. **見た目は変わらない。** Terrazzo は色を `rgb(80% 26.67% 26.67%)` のような百分率で出力する。両テーマの色と影 28 個を Chrome の計算値で比べ、変更前とすべて一致した。
2. **エイリアスは最後に解決される。** 背景色の `color.bg` はダークで `{palette.ink}`、ライトで `{palette.paper}` を指す。CSS では `var(--palette-ink)` のような参照のまま出力される。
3. **値のずれが見つかった。** OG 画像はライトテーマの色を手でコピーしていて、`accent-2` が古い `#996b24` のままだった（CSS は `#86601f`）。同じトークンから生成するようにして揃えた。
4. **`a11y/min-contrast` は既定の context しかチェックしない。** ライトの文字色だけを 1.15:1 にしても、既定が dark なら `tz check` は成功した。既定を light にすると失敗した。両テーマのコントラスト比は `tests/unit/tokens.test.ts` で確かめる。
5. **`$extensionSpecifications` はファイルによって扱いが違う。** [#144](https://github.com/design-tokens/community-group/issues/144) で提案中のキーを仮に置いたところ、トークンファイルのルートではエラーにならず、resolver のルートでは `Unknown key` になった。仕様に入っていないため、このサイトでは使っていない。

## コントラストの修正（2026-12-04）

元の CSS には「WCAG AA: 4.5+」と書かれていたが、ダークの `accent`（`#cc4444`）は背景に対して 3.79:1 しかなかった。スライドの読み上げプレビューでは、警告を小さな文字で `bg-card` の上に表示するので、4.5:1 が必要になる。

色相と彩度はそのままで明度だけを上げ、`#d66868` にした。`bg` に対して 5.11:1、`bg-card` に対して 4.69:1 になる。テストでも文字色 8 種と背景 3 種（`bg` / `bg-secondary` / `bg-card`）の全組み合わせが、両テーマで 4.5:1 以上かを確かめる。
