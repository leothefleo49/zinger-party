import { test, expect, type Page } from '@playwright/test';

test.describe('Online rooms @online', () => {
  test('two players host and join, play two turns, flip a mis-tap, rematch, and close the room', async ({
    browser,
  }) => {
    test.setTimeout(150_000);
    const hostCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const guestCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const host = await hostCtx.newPage();
    const guest = await guestCtx.newPage();
    const errors: string[] = [];
    const wire = (p: Page, label: string) => {
      p.on('console', (m) => {
        if (m.type() === 'error') errors.push(`[${label}] ${m.text()}`);
      });
      p.on('pageerror', (e) => errors.push(`[${label}] ${e.message}`));
    };
    wire(host, 'host');
    wire(guest, 'guest');

    // Host opens a room.
    await host.goto('/online');
    await host.locator('#online-name').fill('Sam');
    await host.getByRole('button', { name: /Create room/i }).click();
    await host.waitForSelector('.room-code-big', { timeout: 25_000 });
    const code = (await host.locator('.room-code-big').innerText()).trim();
    expect(code).toMatch(/^[A-Z2-9]{4}$/);
    await expect(host).toHaveURL(new RegExp(`/online\\?room=${code}$`));

    // Choose a fast 5-second timer for the test.
    const seconds = host.getByRole('spinbutton', { name: 'Custom seconds' });
    await seconds.click();
    await host.keyboard.press('Control+A');
    await host.keyboard.type('5');
    await host.keyboard.press('Tab');
    await expect(seconds).toHaveValue('5');

    // Guest joins through an invite link.
    await guest.goto(`/online?room=${code}`);
    await expect(guest.locator('.invite-banner')).toContainText(`invited to room ${code}`);
    await guest.locator('#online-name').fill('Alex');
    await guest.getByRole('button', { name: /Join room/i }).click();
    await guest.waitForSelector('.room-code-big', { timeout: 25_000 });
    await expect(guest.locator('.room-player-list li')).toHaveCount(2);
    await host.waitForFunction(() => document.querySelectorAll('.room-player-list li').length === 2, null, {
      timeout: 10_000,
    });
    await expect(guest.locator('.settings-summary')).toContainText('5s');
    await expect(host.getByRole('button', { name: /Start game/i })).toBeEnabled();

    // Quick reaction reaches the host.
    await guest.getByRole('button', { name: 'React with 🔥' }).click();
    await expect(host.locator('.reaction-toast')).toContainText('Alex');
    await expect(host.locator('.reaction-toast')).toContainText('🔥');

    await host.getByRole('button', { name: /Start game/i }).click();
    await host.waitForSelector('.online-handoff', { timeout: 10_000 });
    await guest.waitForSelector('.online-handoff', { timeout: 10_000 });

    for (let turn = 1; turn <= 2; turn++) {
      const active = (await host.getByRole('button', { name: /I’m ready/i }).count()) ? host : guest;
      const passive = active === host ? guest : host;

      await active.getByRole('button', { name: /I’m ready/i }).click();
      await active.waitForSelector('.action-correct', { timeout: 10_000 });
      await passive.waitForSelector('.online-waiting-actions', { timeout: 10_000 });
      await expect(passive.locator('.online-play-head')).toContainText('is clueing');

      // Both screens show the same word.
      const activeWord = await active.locator('.word-text').innerText();
      await expect(passive.locator('.word-text')).toHaveText(activeWord);

      // Active clue-giver marks two correct and one skip.
      await active.locator('.action-correct').click();
      await active.waitForTimeout(320);
      await active.locator('.action-skip').click();
      await active.waitForTimeout(320);
      await active.locator('.action-correct').click();

      // Host's synced clock ends the turn; everyone lands in review.
      await active.waitForSelector('.online-review', { timeout: 10_000 });
      await passive.waitForSelector('.online-review', { timeout: 10_000 });
      await expect(active.locator('.online-review .review-top h1')).toContainText('2 correct');
      await expect(passive.locator('.online-review .review-row')).toHaveCount(3);
      await expect(passive.locator('.online-review .review-head')).toContainText('can edit');

      // Only the clue-giver can flip; host/passive review rows are read-only.
      await expect(passive.locator('.online-review button.review-row')).toHaveCount(0);
      await active.locator('.online-review .review-row').nth(1).click();
      await expect(active.locator('.online-review .review-top h1')).toContainText('3 correct');
      await expect(passive.locator('.online-review .review-top h1')).toContainText('3 correct');

      await active.getByRole('button', { name: /Lock in my score/i }).click();
      if (turn === 1) {
        await host.waitForSelector('.online-handoff', { timeout: 10_000 });
        await guest.waitForSelector('.online-handoff', { timeout: 10_000 });
        await expect(host.locator('.score-strip')).toContainText('3');
      }
    }

    // Both players scored 3 -> tie. Every screen celebrates.
    await host.waitForSelector('.online-finished', { timeout: 10_000 });
    await guest.waitForSelector('.online-finished', { timeout: 10_000 });
    await expect(host.locator('.summary-title')).toContainText('tie');
    await expect(guest.locator('.summary-title')).toContainText('tie');
    await expect(host.locator('.leaderboard-row')).toHaveCount(2);
    await expect(guest.locator('.leaderboard-row').first()).toContainText('3');

    // Host starts a rematch with fresh scores and a fresh turn order.
    await host.getByRole('button', { name: /Rematch/i }).click();
    await host.waitForSelector('.online-handoff', { timeout: 10_000 });
    await guest.waitForSelector('.online-handoff', { timeout: 10_000 });
    await expect(host.locator('.score-strip')).not.toContainText('3');
    await host.getByRole('button', { name: /React with 🎉/ }).click();
    await expect(guest.locator('.reaction-toast')).toContainText('🎉');

    // Closing the host room notifies the guest.
    await host.locator('.game-exit').click();
    await host.getByRole('dialog').getByRole('button', { name: /Close room/i }).click();
    await host.waitForSelector('.online-landing', { timeout: 8_000 });
    await guest.waitForSelector('.online-error', { timeout: 8_000 });
    await expect(guest.locator('.online-error')).toContainText('connection to the room was lost');

    expect(errors).toEqual([]);
    await hostCtx.close();
    await guestCtx.close();
  });
});
