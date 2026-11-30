import { defineConfig } from '@terrazzo/cli';
import css from '@terrazzo/plugin-css';

/** html の data-theme 属性に対応する resolver の入力。dark が既定 */
const THEMES = ['dark', 'light'];

/**
 * CSS 変数を読めない場所（satori で描く OG 画像）とテストのために、
 * 同じ resolver から解決済みの不透明色を TypeScript の定数として書き出す。
 */
function themeColors({ filename }) {
    return {
        name: 'site-theme-colors',
        async build({ resolver, outputFile }) {
            const themes = Object.fromEntries(
                THEMES.map((theme) => {
                    const colors = Object.values(resolver.apply({ theme }))
                        .filter((t) => t.id.startsWith('color.') && t.$value.alpha === 1)
                        .map((t) => [t.id.replace('color.', ''), toHex(t.$value.components)]);
                    return [theme, Object.fromEntries(colors)];
                }),
            );
            outputFile(
                filename,
                `// tokens/ から自動生成（pnpm tokens:build）。直接編集しない\nexport const themeColors = ${JSON.stringify(themes, null, 4)} as const;\n`,
            );
        },
    };
}

function toHex(components) {
    return `#${components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`;
}

export default defineConfig({
    tokens: ['./tokens/site.resolver.json'],
    outDir: './src/styles/generated/',
    plugins: [
        css({
            filename: 'tokens.css',
            variableName: (token) => token.id.replaceAll('.', '-'),
            permutations: [
                {
                    input: { theme: 'dark' },
                    prepare: (contents) => `:root,\n[data-theme="dark"] {\n  ${contents}\n}`,
                },
                {
                    input: { theme: 'light' },
                    prepare: (contents) => `[data-theme="light"] {\n  ${contents}\n}`,
                },
            ],
        }),
        themeColors({ filename: 'theme-colors.ts' }),
    ],
});
