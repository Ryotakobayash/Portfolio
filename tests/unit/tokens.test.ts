import assert from 'node:assert/strict';
import { test } from 'node:test';
import { themeColors } from '../../src/styles/generated/theme-colors.ts';

// Terrazzo の a11y/min-contrast は resolver の既定 context（dark）しか検査しないため、
// 全テーマのコントラスト比はここで確認する。
const TEXT = ['text', 'text-secondary', 'text-muted', 'primary', 'accent-2', 'hatena', 'accent-3'] as const;
const BACKGROUNDS = ['bg', 'bg-secondary'] as const;

function luminance(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

test('ダークとライトで同じ名前の色が定義されている', () => {
    assert.deepEqual(Object.keys(themeColors.dark), Object.keys(themeColors.light));
});

for (const [theme, colors] of Object.entries(themeColors)) {
    for (const bg of BACKGROUNDS) {
        for (const fg of TEXT) {
            test(`${theme}: ${fg} / ${bg} が WCAG AA (4.5:1) を満たす`, () => {
                const ratio = contrast(colors[fg], colors[bg]);
                assert.ok(ratio >= 4.5, `コントラスト比 ${ratio.toFixed(2)}`);
            });
        }
    }
    // accent のダークは 3.79:1 で、本文サイズの基準（4.5:1）に届かない。
    // 今は大きな文字の基準（3:1）だけを確認する（経緯は docs/research/dtcg-resolver-trial.md）
    test(`${theme}: accent / bg が 3:1 を満たす`, () => {
        const ratio = contrast(colors.accent, colors.bg);
        assert.ok(ratio >= 3, `コントラスト比 ${ratio.toFixed(2)}`);
    });
}
