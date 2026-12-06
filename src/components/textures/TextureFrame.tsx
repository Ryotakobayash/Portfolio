import type { ComponentType } from 'react';
import { Beam } from './beam';
import { Cells } from './cells';
import { Settle } from './settle';
import { Warp } from './warp';

/**
 * textures.dev のテクスチャを Astro island として置くためのラッパー。
 *
 * テクスチャは「親要素（host）の大きさを埋める」前提で、親の高さが 0 だと最小高さ 240px を自分に付ける。
 * Astro の <astro-island> は display: contents で高さを持たないため、テクスチャを直接 island にすると
 * この判定に引っかかる。ここで host を React 側に描き、Astro 側の箱いっぱいに広げて回避する。
 *
 * 配布元のファイル（settle.tsx など）は手を入れずにそのまま使う。
 */

const TEXTURES = {
    settle: Settle,
    beam: Beam,
    cells: Cells,
    warp: Warp,
} satisfies Record<string, ComponentType<TextureProps>>;

export type TextureName = keyof typeof TEXTURES;

type TextureToken = '--texture-ink' | '--texture-field';

interface TextureProps {
    tokens?: Partial<Record<TextureToken, string>>;
    static?: boolean;
}

interface TextureFrameProps {
    texture: TextureName;
    /** 線や点の色（CSS の値）。既定はサイトの本文色 */
    ink?: string;
    /** 背景色（CSS の値）。既定はカード背景色 */
    field?: string;
}

export default function TextureFrame({
    texture,
    ink = 'var(--color-text)',
    field = 'var(--color-bg-card)',
}: TextureFrameProps) {
    const Texture = TEXTURES[texture];
    return (
        // 装飾なので支援技術には読ませない。名前は Astro 側の見出しやカードが持つ
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
            <Texture tokens={{ '--texture-ink': ink, '--texture-field': field }} />
        </div>
    );
}
