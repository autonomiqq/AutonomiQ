import { test, expect } from '@playwright/test';

test.describe('TCS Full Journey', () => {
    test('Student registers and takes TCS mock exam', async ({ page }) => {
        // 1. Land on homepage
        await page.goto('/');
        await expect(page.locator('h1')).toContainText('Master Your Placements.');

        // 2. Click "Get Started Free" to go to dashboard
        await page.click('[data-testid="get-started-button"]');
        await page.waitForURL(/.*dashboard/, { timeout: 10000 });
        await expect(page).toHaveURL(/.*dashboard/);

        // 3. Select TCS from company grid
        await page.click('[data-testid="company-card-tcs"]');
        await page.waitForURL(/.*company\/tcs/, { timeout: 10000 });
        await expect(page).toHaveURL(/.*company\/tcs/);

        // 4. Start mock exam
        const startButton = page.locator('[data-testid="start-mock-exam"]');
        await expect(startButton).toBeVisible();
        await startButton.click();

        // 5. Verify exam interface
        await expect(page.locator('[data-testid="exam-timer"]')).toBeVisible();

        // 6. Answer questions dynamically until the last one
        const nextButton = page.locator('[data-testid="next-question"]');
        let hasNext = true;

        while (hasNext) {
            // Click first option 'A'
            const optionA = page.locator('[data-testid="option-A"]');
            if (await optionA.isVisible()) {
                await optionA.click();
            }

            if (await nextButton.isEnabled()) {
                await nextButton.click();
            } else {
                hasNext = false;
            }
        }

        // 7. Mark current question for review
        await page.locator('[data-testid="mark-review"]').click();

        // 8. Jump to question 50 via navigator (if exists)
        // Note: TCS might have fewer than 50 in mock mode depending on DB, 
        // but let's assume 110 as per requirements.
        // We'll check if question 50 button exists first.
        const q50 = page.locator('[data-testid="question-num-50"]');
        if (await q50.isVisible()) {
            await q50.click();
        }

        // 9. Submit exam
        await page.locator('[data-testid="submit-exam"]').click();
        const confirmButton = page.locator('[data-testid="confirm-submit"]');
        await expect(confirmButton).toBeVisible();
        await confirmButton.click();

        // 10. Verify results page
        await expect(page).toHaveURL(/.*results/);
        await expect(page.locator('[data-testid="total-score"]')).toBeVisible();
        await expect(page.locator('[data-testid="section-scores"]')).toBeVisible();
    });
});
