import { test, expect } from '@playwright/test';

test.describe('Visual Regression Suite', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('Verify Landing Page Visuals', async ({ page }) => {
        await expect(page).toHaveScreenshot('landing-desktop.png');
    });

    test('Verify Dashboard Visuals (Tolerated)', async ({ page }) => {
        await page.goto('/dashboard');
        // Charts have 2% tolerance due to data changes
        await expect(page).toHaveScreenshot('dashboard.png', {
            maxDiffPixelRatio: 0.02,
            mask: [page.locator('.recharts-responsive-container')],
        });
    });

    test('Verify Company Grid Visuals', async ({ page }) => {
        await page.goto('/dashboard');
        await expect(page).toHaveScreenshot('company-grid.png');
    });

    test('Verify Exam Interface Visuals', async ({ page }) => {
        await page.goto('/');
        await page.click('[data-testid="get-started-button"]');
        await page.click('[data-testid="company-card-tcs"]');
        await page.click('[data-testid="start-mock-exam"]');

        // Mask the timer to avoid false positives
        await expect(page).toHaveScreenshot('exam-interface.png', {
            mask: [page.locator('[data-testid="exam-timer"]')],
        });
    });

    test('Verify Results Page Visuals', async ({ page }) => {
        await page.goto('/results/demo-session-tcs');
        await expect(page).toHaveScreenshot('results-page.png', {
            maxDiffPixelRatio: 0.02,
            mask: [page.locator('.recharts-responsive-container')],
        });
    });

    test('Verify Leaderboard Visuals', async ({ page }) => {
        await page.goto('/leaderboard');
        await expect(page).toHaveScreenshot('leaderboard.png');
    });
});
