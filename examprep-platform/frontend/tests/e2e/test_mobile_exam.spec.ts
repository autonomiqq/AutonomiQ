import { test, expect, devices } from '@playwright/test';

test.use({ ...devices['iPhone 13'] });

test.describe('Mobile Exam Interface', () => {
    test('Should render correctly on mobile viewport', async ({ page }) => {
        await page.goto('/');

        // 1. Verify mobile-friendly landing page
        await expect(page.locator('h1')).toContainText('Master Your Placements.');

        // 2. Click "Get Started Free"
        await page.click('[data-testid="get-started-button"]');
        await page.waitForURL(/.*dashboard/, { timeout: 10000 });
        await expect(page).toHaveURL(/.*dashboard/);

        // 3. Navigate to TCS
        await page.click('[data-testid="company-card-tcs"]');
        await page.waitForURL(/.*company\/tcs/, { timeout: 10000 });

        // 4. Start Exam
        await page.click('[data-testid="start-mock-exam"]');

        // 4. Verify touch-friendly elements
        const nextButton = page.locator('[data-testid="next-question"]');
        await expect(nextButton).toBeVisible();

        // Check if navigator is hidden in mobile by default (hidden md:block in ExamInterface)
        const navigator = page.locator('[data-testid="question-navigator"]');
        await expect(navigator).not.toBeVisible();
    });
});
