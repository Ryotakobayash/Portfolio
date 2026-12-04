import Highcharts from 'highcharts';
import HighchartsReactImport from 'highcharts-react-official';
import type { HighchartsReactProps, HighchartsReactRefObject } from 'highcharts-react-official';
import { createElement, useEffect, useState } from 'react';

let accessibilityLoaded = false;

/**
 * accessibility モジュールの読み込み完了を表す Promise。
 * モジュールが組み込まれる前に作られたグラフは `options.accessibility` を持たない。
 * そのグラフを後から update() すると、凡例の描画でモジュールのイベントが
 * 「Cannot read properties of undefined (reading 'enabled')」を投げ、island ごと消える。
 */
export const highchartsAccessibilityReady: Promise<void> =
    typeof window === 'undefined'
        ? Promise.resolve()
        : import('highcharts/modules/accessibility')
              .then((mod) => {
                  const init = (mod as any).default || mod;
                  if (typeof init === 'function') init(Highcharts);
              })
              .catch(() => {})
              .finally(() => {
                  accessibilityLoaded = true;
              });

// highcharts-react-official は UMD バンドルのため、dev の SSR(Node の CJS interop)では
// default import がモジュール全体({ HighchartsReact, default })に化けて
// "Element type is invalid" で island が丸ごと落ちる。
// 環境差を吸収してコンポーネント本体を取り出す。
const BaseHighchartsReact = ((HighchartsReactImport as any).default ??
    HighchartsReactImport) as typeof HighchartsReactImport;

/**
 * accessibility モジュールの組み込みを待ってからグラフを作る HighchartsReact。
 * 待っている間はグラフと同じ高さの空き領域を置き、レイアウトのずれを防ぐ。
 * ref は React 19 の props として BaseHighchartsReact にそのまま渡る。
 */
export function HighchartsReact(props: HighchartsReactProps & { ref?: React.Ref<HighchartsReactRefObject> }) {
    // SSR とハイドレーション直後の描画を一致させるため、初回は常に空き領域を描く
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (ready) return;
        if (accessibilityLoaded) {
            setReady(true);
            return;
        }
        let active = true;
        highchartsAccessibilityReady.then(() => {
            if (active) setReady(true);
        });
        return () => {
            active = false;
        };
    }, [ready]);

    if (!ready) {
        const height = props.options?.chart?.height;
        return createElement('div', {
            'aria-hidden': true,
            style: { height: typeof height === 'number' ? `${height}px` : (height ?? undefined) },
        });
    }
    return createElement(BaseHighchartsReact, props);
}

export type { HighchartsReactRefObject };
