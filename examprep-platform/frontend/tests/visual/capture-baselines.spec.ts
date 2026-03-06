import { test, expect } from '@playwright/test';

test.describe('Visual Baselines Capture', () => {
    test('Capture Landing Page - Desktop', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('h1')).toContainText('Master Your Placements.');
        await expect(page).toHaveScreenshot('landing-desktop.png');
    });

    test('Capture Landing Page - Mobile', async ({ page, isMobile }) => {
        if (!isMobile) return;
        await page.goto('/');
        await expect(page).toHaveScreenshot('landing-mobile.png');
    });

    test('Capture Dashboard', async ({ page }) => {
        await page.goto('/dashboard');
        // Mask the charts as they are animated/data-driven
        await expect(page).toHaveScreenshot('dashboard.png', {
            mask: [page.locator('.recharts-responsive-container')],
        });
    });

    test('Capture Company Grid', async ({ page }) => {
        await page.goto('/dashboard');
        await expect(page.locator('[data-testid="company-card-tcs"]')).toBeVisible();
        await expect(page).toHaveScreenshot('company-grid.png');
    });

    test('Capture Exam Interface', async ({ page }) => {
        // Navigate through landing to start a sample exam
        await page.goto('/');
        await page.click('[data-testid="get-started-button"]');
        await page.click('[data-testid="company-card-tcs"]');
        await page.click('[data-testid="start-mock-exam"]');

        await expect(page.locator('[data-testid="exam-timer"]')).toBeVisible();
        // Mask the timer as it changes every second
        await expect(page).toHaveScreenshot('exam-interface.png', {
            mask: [page.locator('[data-testid="exam-timer"]')],
        });
    });

    test('Capture Results Page', async ({ page }) => {
        // Mock session or navigate
        await page.goto('/results/demo-session-tcs');
        await expect(page.locator('[data-testid="total-score"]')).toBeVisible();
        await expect(page).toHaveScreenshot('results-page.png', {
            mask: [page.locator('.recharts-responsive-container')],
        });
    });

    test('Capture Leaderboard', async ({ page }) => {
        await page.goto('/leaderboard');
        await expect(page.locator('h1')).toContainText('Global Rankings');
        await expect(page).toHaveScreenshot('leaderboard.png');
    });
});
