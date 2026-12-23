import { test, expect, type Page } from '@playwright/test';

async function installClock(page: Page) {
  await page.clock.install({ time: new Date('2026-12-22T18:00:00') });
}

async function setCustomSeconds(page: Page, seconds = '5') {
  const field = page.getByRole('spinbutton', { name: 'Custom seconds' });
  await field.scrollIntoViewIfNeeded();
  await field.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.type(seconds);
  await page.keyboard.press('Tab');
  await expect(field).toHaveValue(seconds);
}

test.describe('site shell', () => {
  test('home advertises modes, install help opens, and 404 recovers', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Talk fast/i })).toBeVisible();
    await expect(page.locator('.mode-card')).toHaveCount(5);
    await expect(page.locator('.mode-card')).toContainText([
      'Sprint',
      'Classic Hot Potato',
      '3-Round Marathon',
      'Referee',
      'Online Rooms',
    ]);

    await page.getByRole('button', { name: /Install app/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Put Zinger on your home screen');
    await expect(dialog).toContainText('Add to Home Screen');
    await dialog.getByRole('button', { name: /Close dialog/i }).click();
    await expect(dialog).toBeHidden();

    await page.goto('/nope');
    await expect(page.getByText(/Looks like that page got/i)).toBeVisible();
    await page.getByRole('link', { name: /Back to home/i }).click();
    await expect(page).toHaveURL('/');
  });

  test('word vault lists 34 packs, searches words, and toggles the 18+ pack', async ({ page }) => {
    await page.goto('/categories');
    await expect(page.locator('.vault-card')).toHaveCount(33);
    await page.getByRole('button', { name: /Show 18\+ pack/i }).click();
    await expect(page.locator('.vault-card')).toHaveCount(34);
    await expect(page.locator('.vault-card.adult')).toContainText('After Hours');

    const search = page.getByRole('searchbox', { name: /Search the word vault/i });
    await search.fill('pangolin');
    await expect(page.locator('.vault-card')).toHaveCount(1);
    await page.locator('.vault-peek-btn').click();
    await expect(page.locator('.vault-card.open .vault-words')).toContainText('Pangolin');

    await search.fill('zzzznotaword');
    await expect(page.getByText(/No pack contains/i)).toBeVisible();
  });

  test('how-to-play and research sections render', async ({ page }) => {
    await page.goto('/how-to-play');
    await expect(page.getByRole('heading', { name: /not get caught/i })).toBeVisible();
    await expect(page.locator('#basics')).toContainText('Two buttons');
    await expect(page.locator('#modes')).toContainText('Classic Hot Potato');
    await expect(page.locator('#online')).toContainText('peer-to-peer');
    await expect(page.locator('#sources')).toContainText('Catch Phrase');
    await expect(page.locator('#install')).toContainText('Add to Home Screen');
  });
});

test.describe('Sprint', () => {
  test('solo sprint: count, flip a mis-tap in review, lock in, and log stats', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/sprint');
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Start my sprint/i }).click();
    await page.waitForURL('**/game/sprint');

    await expect(page.locator('.handoff-facts')).toContainText('5s');
    await page.getByRole('button', { name: /Start the timer/i }).click();
    await page.clock.fastForward(2100);
    await expect(page.locator('.word-text')).toBeVisible();

    // Separate verdict buttons, guarded against double taps: two clicks in the same task
    // only register the first one.
    await page.evaluate(() => {
      (document.querySelector('.action-correct') as HTMLButtonElement).click();
      (document.querySelector('.action-skip') as HTMLButtonElement).click();
    });
    await page.clock.fastForward(300);
    await expect(page.locator('.hud-stat').first()).toContainText('1');
    await page.locator('.action-skip').click();
    await page.clock.fastForward(300);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);

    await expect(page.locator('.review-top h1')).toContainText('2 correct');
    await expect(page.locator('.review-top h1')).toContainText('1 skipped');
    await expect(page.locator('.review-row')).toHaveCount(3);

    // Flip the skipped word to correct and watch the live score update.
    await page.locator('.review-row').nth(1).click();
    await expect(page.locator('.review-top h1')).toContainText('3 correct');
    await expect(page.locator('.review-top h1')).toContainText('0 skipped');
    await expect(page.locator('.review-score-big strong')).toHaveText('3');

    await page.getByRole('button', { name: /Lock in & see results/i }).click();
    await expect(page.locator('.summary-title')).toContainText('New personal best');
    await expect(page.locator('.solo-score-number')).toHaveText('3');
    await expect(page.locator('.summary-tape .review-head')).toContainText('Final — locked in');

    const history = await page.evaluate(() => JSON.parse(localStorage.getItem('zinger.v1.history') || '[]'));
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ mode: 'sprint', correctWords: 3, skippedWords: 0, bestScore: 3 });

    // Stats page reflects the finished game.
    await page.goto('/stats');
    await expect(page.locator('.stat-value').nth(0)).toHaveText('3');
    await expect(page.locator('.stat-value').nth(1)).toHaveText('1');
    await expect(page.locator('.history-item')).toHaveCount(1);
    await page.locator('.history-summary').click();
    await expect(page.locator('.history-details .history-word')).toHaveCount(3);
  });

  test('pass & play works without names, rotates players, and declares a winner', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/sprint');
    await page.getByRole('button', { name: /Pass & play/i }).click();
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Start party sprint/i }).click();
    await page.waitForURL('**/game/sprint');

    // Blank names fall back to Player 1 / Player 2.
    await expect(page.locator('.handoff-title')).toContainText('Player 1');
    await expect(page.locator('.handoff-start')).toHaveText(/Player 1 is ready/);
    await page.getByRole('button', { name: /Player 1 is ready/i }).click();
    await page.clock.fastForward(2100);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(300);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await expect(page.locator('.review-row')).toHaveCount(2);
    await page.getByRole('button', { name: /Lock in & pass on/i }).click();

    await expect(page.locator('.handoff-title')).toContainText('Player 2');
    await expect(page.locator('.handoff-scores')).toContainText('Player 1');
    await page.getByRole('button', { name: /Player 2 is ready/i }).click();
    await page.clock.fastForward(2100);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: /Lock in & see results/i }).click();

    await expect(page.locator('.summary-title')).toContainText('Player 1 takes it');
    await expect(page.locator('.leaderboard-row').first()).toContainText('Player 1');
    await expect(page.locator('.leaderboard-row').first()).toContainText('2');
  });

  test('saved game can be resumed from home after leaving mid-game', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/sprint');
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Start my sprint/i }).click();
    await page.waitForURL('**/game/sprint');
    await page.locator('.game-exit').click();
    await page.getByRole('dialog').getByRole('button', { name: /Leave game/i }).click();
    await page.waitForURL('/');
    await expect(page.locator('.resume-bar')).toContainText('Sprint · Solo');
    await page.getByRole('button', { name: /^Resume$/ }).click();
    await expect(page.locator('.handoff-start')).toContainText('Start the timer');
    await page.reload();
    await expect(page.locator('.handoff-start')).toContainText('Start the timer');
  });
});

test.describe('Daily Zinger', () => {
  test('daily uses a fixed 60s deck, records the best score, and builds a streak', async ({ page }) => {
    await installClock(page);
    await page.goto('/daily');
    await expect(page.locator('.daily-hero h1')).toContainText('Sixty seconds');
    await page.getByRole('button', { name: /Start today’s sprint/i }).click();
    await page.waitForURL('**/game/sprint');
    await expect(page.locator('.handoff-title')).toContainText('Daily Zinger #356');
    await expect(page.locator('.handoff-facts')).toContainText('60s');
    await expect(page.locator('.handoff-facts')).toContainText('33 packs');

    await page.getByRole('button', { name: /Start the timer/i }).click();
    await page.clock.fastForward(2100);
    await expect(page.locator('.ring-time')).toBeVisible();
    await page.locator('.action-correct').click();
    await page.clock.fastForward(300);
    await page.locator('.action-skip').click();
    await page.clock.fastForward(300);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.locator('.review-row').nth(1).click();
    await page.getByRole('button', { name: /Lock in/i }).click();

    await expect(page.locator('.summary-title')).toContainText('New daily best');
    await expect(page.locator('.daily-result-grid')).toContainText('Current streak');
    await expect(page.locator('.daily-result-grid')).toContainText('1 day');
    await expect(page.getByRole('button', { name: /Share score/i })).toBeVisible();

    const daily = await page.evaluate(() => JSON.parse(localStorage.getItem('zinger.v1.daily') || '{}'));
    expect(daily['2026-12-22']).toEqual({ best: 3, plays: 1 });

    await page.getByRole('button', { name: /Back to Daily/i }).click();
    await expect(page.locator('.daily-ticket-score')).toHaveText('3');
    await expect(page.getByRole('button', { name: /^Play again$/i })).toBeVisible();
    await expect(page.locator('.recent-dailies, .daily-past-list')).toContainText('1 try');
  });
});

test.describe('Classic Hot Potato', () => {
  test('full game: hidden timer, pass handoff, steal bonus, mid-pass buzz, and target win', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/classic');
    await page.getByRole('button', { name: /Fixed time/i }).click();
    await setCustomSeconds(page, '5');
    const target = page.getByRole('spinbutton', { name: 'Custom target' });
    await target.scrollIntoViewIfNeeded();
    await target.click();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('3');
    await page.keyboard.press('Tab');
    await expect(target).toHaveValue('3');
    await page.getByRole('button', { name: /Start Classic/i }).click();
    await page.waitForURL('**/game/classic');

    // Round 1: Team 1 starts.
    await expect(page.locator('.classic-intro')).toContainText('5s · hidden');
    await page.getByRole('button', { name: /Start Round 1/i }).click();
    await page.clock.fastForward(2100);
    await expect(page.locator('.holder-chip')).toContainText('Team 1 has the phone');
    await expect(page.locator('.hidden-timer')).toContainText('Hidden timer');

    // Got it -> pass screen hides word & requires the receiver to reveal.
    await page.getByRole('button', { name: /Got it — Pass/i }).click();
    await expect(page.locator('.pass-screen')).toContainText('Pass it to Team 2');
    await expect(page.locator('.word-card')).toHaveCount(0);
    await page.clock.fastForward(400); // handoff takes longer than the 260ms tap guard in real life
    await page.getByRole('button', { name: /Team 2 is ready — reveal word/i }).click();
    await expect(page.locator('.holder-chip')).toContainText('Team 2 has the phone');

    // Buzzer during clueing -> Team 1 +1, steal chance.
    await page.clock.fastForward(6000);
    await expect(page.locator('.buzz-word')).toHaveText('BUZZ!');
    await expect(page.locator('.score-strip')).toContainText('Team 1');
    await page.getByRole('button', { name: /Reveal the answer/i }).click();
    await expect(page.locator('.steal-word-card')).toBeVisible();
    await page.getByRole('button', { name: /We got it! \+1/i }).click();
    await expect(page.locator('.summary-title')).toContainText('Team 1 takes the round');
    await expect(page.locator('.final-team').first()).toContainText('2');

    // Round 2: holder alternates to Team 2. A buzz mid-pass catches the passer and skips the steal.
    await page.getByRole('button', { name: /Next round/i }).click();
    await expect(page.locator('.classic-intro')).toContainText('Team 2, you hold the phone');
    await page.getByRole('button', { name: /Start Round 2/i }).click();
    await page.clock.fastForward(2100);
    await page.getByRole('button', { name: /Got it — Pass/i }).click();
    await expect(page.locator('.pass-screen')).toBeVisible();
    await page.clock.fastForward(6000);
    await expect(page.locator('.round-note')).toContainText('Caught mid-pass');
    await expect(page.locator('.summary-title')).toContainText('Team 1 wins it');
    await expect(page.locator('.buzz-word')).toHaveCount(0); // no steal on a mid-pass buzz

    await page.getByRole('button', { name: /See final scores/i }).click();
    await expect(page.locator('.summary-title')).toContainText('Team 1 wins!');
    await expect(page.locator('.final-team-score').first()).toHaveText('3');
    const history = await page.evaluate(() => JSON.parse(localStorage.getItem('zinger.v1.history') || '[]'));
    expect(history[0]).toMatchObject({ mode: 'classic', summary: 'Team 1 won 3–0', winners: ['Team 1'] });
  });
});

test.describe('3-Round Marathon', () => {
  test('same bowl through talk, one-word, and charades rounds with editable reviews', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/marathon');
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Start Marathon/i }).click();
    await page.waitForURL('**/game/marathon');

    await expect(page.locator('.twist-hero')).toContainText('Round 1');
    await page.getByRole('button', { name: /Start Team 1’s turn/i }).click();
    await page.clock.fastForward(2100);
    await expect(page.locator('.twist-banner')).toContainText('Talk it out');
    await page.locator('.action-correct').click();
    await page.clock.fastForward(300);
    await page.locator('.action-skip').click();
    await page.clock.fastForward(300);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.locator('.review-row').nth(1).click(); // skipped -> correct
    await page.getByRole('button', { name: /Lock in & pass to Team 2/i }).click();

    await page.getByRole('button', { name: /Start Team 2’s turn/i }).click();
    await page.clock.fastForward(2100);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: /Lock in & see Round 1 scores/i }).click();

    // Bowl is set from all reviewed Round-1 correct words, padded to 8.
    await expect(page.locator('.summary-title')).toContainText('The bowl is set');
    await expect(page.locator('.bowl-chip')).toHaveCount(8);
    await expect(page.locator('.next-round-card')).toContainText('One word only');

    // Round 2: Team 2 leads.
    await page.getByRole('button', { name: /Start Round 2 · Team 2/i }).click();
    await expect(page.locator('.twist-hero')).toContainText('One word only');
    await page.getByRole('button', { name: /Start Team 2’s turn/i }).click();
    await page.clock.fastForward(2100);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(300);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: /Lock in & pass to Team 1/i }).click();
    await page.getByRole('button', { name: /Start Team 1’s turn/i }).click();
    await page.clock.fastForward(2100);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: /Lock in & see Round 2 scores/i }).click();
    await expect(page.locator('.bowl-chip')).toHaveCount(8);
    await expect(page.locator('.next-round-card')).toContainText('No words at all');

    // Round 3: Team 1 leads, then Team 2.
    await page.getByRole('button', { name: /Start Round 3 · Team 1/i }).click();
    await expect(page.locator('.twist-hero')).toContainText('No words at all');
    await page.getByRole('button', { name: /Start Team 1’s turn/i }).click();
    await page.clock.fastForward(2100);
    await expect(page.locator('.twist-banner')).toContainText('No words at all');
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: /Lock in & pass to Team 2/i }).click();
    await page.getByRole('button', { name: /Start Team 2’s turn/i }).click();
    await page.clock.fastForward(2100);
    await page.locator('.action-skip').click();
    await page.clock.fastForward(61_000);
    await page.getByRole('button', { name: /Lock in & see final scores/i }).click();

    await expect(page.locator('.summary-title')).toContainText('Team 1 takes the crown');
    await expect(page.locator('.final-team-score').first()).toHaveText('5');
    await expect(page.locator('.final-team-score').nth(1)).toHaveText('3');
    const history = await page.evaluate(() => JSON.parse(localStorage.getItem('zinger.v1.history') || '[]'));
    expect(history[0]).toMatchObject({ mode: 'marathon', summary: 'Team 1 won 5–3 after three rounds' });
  });
});

test.describe('Referee mode', () => {
  test('manual countdown: pause, resume, live tally, flip a mis-tap, save, and start fresh', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/referee');
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Open the table/i }).click();
    await page.waitForURL('**/game/referee');
    await expect(page.locator('.referee-ready-time')).toContainText('5');

    await page.getByRole('button', { name: /Start timer/i }).click();
    await expect(page.locator('.phase-pill')).toContainText('Buzzer running');
    await page.getByRole('button', { name: /^Pause$/i }).click();
    await expect(page.locator('.phase-pill')).toHaveText('Paused');
    await page.getByRole('button', { name: /^Resume$/i }).click();
    await expect(page.locator('.phase-pill')).toContainText('Buzzer running');

    await page.clock.fastForward(500);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(300);
    await page.locator('.action-skip').click();
    await page.clock.fastForward(300);
    await page.locator('.action-correct').click();
    await page.getByRole('button', { name: /\+10 sec/i }).click();
    await page.clock.fastForward(16_000);
    await expect(page.locator('.phase-pill')).toContainText('Time! Check the tally');
    await expect(page.locator('.timeup-emoji')).toBeVisible();

    await page.locator('.review-row').nth(1).click();
    await expect(page.locator('.tally-correct')).toHaveText('3 correct');
    await page.getByRole('button', { name: /Save tally/i }).click();
    await expect(page.locator('.toast')).toContainText('Tally saved');
    await expect(page.getByRole('button', { name: /Saved ✓/i })).toBeDisabled();

    const history = await page.evaluate(() => JSON.parse(localStorage.getItem('zinger.v1.history') || '[]'));
    expect(history[0]).toMatchObject({ mode: 'referee', summary: '3 correct · 0 skipped' });

    await page.getByRole('button', { name: /Fresh round/i }).click();
    await expect(page.locator('.phase-pill')).toHaveText('Ready when you are');
    await expect(page.locator('.tally-correct')).toHaveText('0 correct');
  });

  test('stopwatch counts up, pauses, and stops for review', async ({ page }) => {
    await installClock(page);
    await page.goto('/play/referee');
    await page.getByRole('button', { name: /Stopwatch/i }).click();
    await page.getByRole('button', { name: /Open the table/i }).click();
    await page.waitForURL('**/game/referee');
    await page.getByRole('button', { name: /Start stopwatch/i }).click();
    await page.clock.fastForward(3200);
    await expect(page.locator('.stopwatch-display strong')).toHaveText('0:03');
    await page.getByRole('button', { name: /^Pause$/i }).click();
    await expect(page.locator('.stopwatch-display strong')).toHaveText('0:03');
    await page.getByRole('button', { name: /Stop & check tally/i }).click();
    await expect(page.locator('.phase-pill')).toContainText('Time! Check the tally');
    await expect(page.getByRole('button', { name: /Fresh round/i })).toBeVisible();
  });
});

test.describe('Custom decks', () => {
  test('build, edit, preview, play, and delete a custom deck', async ({ page }) => {
    await installClock(page);
    await page.goto('/categories?custom=1');
    await page.locator('#deck-name').fill('Office Chaos');
    await page.locator('#deck-emoji').fill('🏢');
    await page.locator('.tone-swatch').nth(3).click();
    await page.locator('#deck-desc').fill('Inside jokes from the 9-to-5.');
    await page.locator('#deck-words').fill(
      'Monday stand-up\nCoffee machine\nDave from accounting\nPer my last email\nBadge photo\nmonday stand-up',
    );
    await expect(page.locator('.word-counter')).toHaveText('5/120 words');
    await page.getByRole('button', { name: /Save custom deck/i }).click();
    await expect(page.locator('.custom-pack-row')).toHaveCount(1);
    await expect(page.locator('.custom-pack-row')).toContainText('Office Chaos');
    await expect(page.locator('.custom-pack-row')).toContainText('Dave from accounting');
    await expect(page.locator('.toast')).toContainText('saved');

    // Edit the deck name.
    await page.getByRole('button', { name: 'Edit Office Chaos' }).click();
    await page.locator('#deck-name').fill('Office Chaos Deluxe');
    await page.getByRole('button', { name: /Save changes/i }).click();
    await expect(page.locator('.custom-pack-row')).toContainText('Office Chaos Deluxe');

    // Play it in a solo sprint, with only the custom deck selected.
    await page.goto('/play/sprint');
    await page.getByRole('button', { name: /^Clear$/ }).click();
    await page.locator('.pack-chip', { hasText: 'Office Chaos Deluxe' }).click();
    await expect(page.locator('.picker-summary')).toContainText('1 pack · 5 playable words');
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Start my sprint/i }).click();
    await page.waitForURL('**/game/sprint');
    await expect(page.locator('.handoff-facts')).toContainText('5 cards');
    await page.getByRole('button', { name: /Start the timer/i }).click();
    await page.clock.fastForward(2100);
    const shown = await page.locator('.word-text').innerText();
    expect(['Monday stand-up', 'Coffee machine', 'Dave from accounting', 'Per my last email', 'Badge photo']).toContain(shown);

    // Delete the deck.
    await page.goto('/categories?custom=1');
    await page.getByRole('button', { name: 'Delete Office Chaos Deluxe' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /Delete deck/i }).click();
    await expect(page.locator('.custom-pack-row')).toHaveCount(0);
    await expect(page.getByText('No custom decks yet')).toBeVisible();
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('mobile menu, layouts, and a full solo sprint fit a phone screen', async ({ page }) => {
    await installClock(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Talk fast/i })).toBeVisible();
    await page.locator('.mobile-menu-btn').click();
    await expect(page.locator('.mobile-nav')).toBeVisible();
    await page.locator('.mobile-nav').getByRole('link', { name: 'Word packs' }).click();
    await page.waitForURL('**/categories');
    await expect(page.locator('.vault-card')).toHaveCount(33);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await page.goto('/play/sprint');
    await setCustomSeconds(page, '5');
    await page.getByRole('button', { name: /Start my sprint/i }).scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Start my sprint/i }).click();
    await page.waitForURL('**/game/sprint');
    await page.getByRole('button', { name: /Start the timer/i }).click();
    await page.clock.fastForward(2100);
    await expect(page.locator('.word-text')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.locator('.action-correct').click();
    await page.clock.fastForward(61_000);
    await expect(page.locator('.review-row.correct')).toHaveCount(1);
    await page.getByRole('button', { name: /Lock in/i }).click();
    await expect(page.locator('.summary-title')).toContainText('New personal best');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
