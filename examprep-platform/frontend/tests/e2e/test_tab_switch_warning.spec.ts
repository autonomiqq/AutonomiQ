import { test, expect } from '@playwright/test';

test.describe('Proctoring Anti-Cheat', () => {
    test('Should show warning modal on tab switch', async ({ page }) => {
        // 1. Start an exam
        await page.goto('/');
        await page.click('[data-testid="get-started-button"]');
        await page.click('[data-testid="company-card-tcs"]');
        await page.click('[data-testid="start-mock-exam"]');

        // 2. Simulate tab switch (using visibilitychange)
        await page.evaluate(() => {
            Object.defineProperty(document, 'visibilityState', { value: 'hidden', writable: true });
            document.dispatchEvent(new Event('visibilitychange'));
        });

        // 3. Verify warning modal appears
        const warningModal = page.locator('[data-testid="tab-warning-modal"]');
        await expect(warningModal).toBeVisible();
        await expect(warningModal).toContainText('Proctoring Alert!');

        // 4. Click 'Return to Exam'
        await page.click('[data-testid="return-to-exam"]');
        await expect(warningModal).not.toBeVisible();
    });
});
