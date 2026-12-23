import { expect, test } from '@playwright/test';

const SLIDE_URL = '/slides/slide-system-2026';

test('発表者画面が別ウィンドウで開き、聴衆画面とスライドが連動する', async ({ page, context, headless }) => {
    const errors: string[] = [];
    context.on('page', (opened) => opened.on('pageerror', (error) => errors.push(error.message)));
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(SLIDE_URL, { waitUntil: 'domcontentloaded' });
    const counter = page.locator('#slide-counter');
    await expect(counter).toHaveText(/^1 \//);

    const popupPromise = page.waitForEvent('popup');
    await page.locator('#open-presenter-btn').click();
    const presenter = await popupPromise;
    const presenterCounter = presenter.locator('#slide-counter');
    await expect(presenterCounter).toHaveText(/^1 \//);

    // タブではなく独立したポップアップウィンドウであること
    expect(await presenter.evaluate(() => window.toolbar.visible)).toBe(false);

    // ヘッドレスの Chrome は全画面表示を許可しないため、実ウィンドウ（--headed）のときだけ全画面にする
    if (!headless) {
        await page.bringToFront();
        await page.locator('#fullscreen-btn').click();
        await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
    }

    // 発表者 → 聴衆
    await presenter.locator('#next-btn').click();
    await expect(counter).toHaveText(/^2 \//);
    await expect(presenterCounter).toHaveText(/^2 \//);

    // 聴衆 → 発表者
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText(/^3 \//);
    await expect(presenterCounter).toHaveText(/^3 \//);

    // 「Up Next」の複製による View Transition の重複エラーが出ないこと
    expect(errors).toEqual([]);
});
