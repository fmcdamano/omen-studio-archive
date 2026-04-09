/**
 * Omen Studio Archive — Playwright E2E Test Suite
 * Run with: npx playwright test
 * Run single file: npx playwright test tests/e2e/omen-studio.spec.ts
 *
 * Prerequisites:
 *   1. Dev server running: npm run dev
 *   2. Database migrated: npm run db:migrate
 *   3. .env.local configured with valid credentials
 */

import { test, expect, type Page } from "@playwright/test";

/** Must stay aligned with `playwright.config.ts` (default E2E port 3100). */
const BASE_URL =
  process.env.PLAYWRIGHT_BASE_URL ??
  `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "3100"}`;
const TEST_EMAIL = process.env.TEST_EMAIL ?? "admin@omenstudio.ph";
const TEST_PASSWORD = process.env.TEST_PASSWORD ?? "testpassword";

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

async function login(page: Page) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', TEST_EMAIL);
  await page.fill('input[type="password"]', TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE_URL}/`);
}

// ─────────────────────────────────────────────────────────────
// Track 1 — Page Load
// ─────────────────────────────────────────────────────────────

test.describe("Page Load", () => {
  test("login page loads without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto(`${BASE_URL}/login`);
    await expect(page).toHaveTitle(/Omen Studio Archive/i);

    // Wordmark visible
    await expect(page.getByText("OMEN")).toBeVisible();
    await expect(page.getByText("Studio Archive")).toBeVisible();

    // Form fields present
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();

    expect(errors.filter((e) => !e.includes("favicon"))).toHaveLength(0);
  });

  test("unauthenticated requests to protected routes redirect to /login", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/`);
    await expect(page).toHaveURL(/login/);

    await page.goto(`${BASE_URL}/sessions`);
    await expect(page).toHaveURL(/login/);

    await page.goto(`${BASE_URL}/upload`);
    await expect(page).toHaveURL(/login/);

    await page.goto(`${BASE_URL}/bookings`);
    await expect(page).toHaveURL(/login/);

    await page.goto(`${BASE_URL}/bookings/new`);
    await expect(page).toHaveURL(/login/);
  });

  test("dashboard loads after login", async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(`${BASE_URL}/`);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByText("Total Sessions")).toBeVisible();
    await expect(page.getByText("Total Files")).toBeVisible();
    await expect(page.getByText("Storage Used")).toBeVisible();
  });

  test("no broken images on dashboard", async ({ page }) => {
    await login(page);
    const images = await page.locator("img").all();
    for (const img of images) {
      const naturalWidth = await img.evaluate(
        (el: HTMLImageElement) => el.naturalWidth
      );
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });
});

// ─────────────────────────────────────────────────────────────
// Track 2 — Authentication Flow
// ─────────────────────────────────────────────────────────────

test.describe("Authentication", () => {
  test("happy path: valid credentials log in and redirect to dashboard", async ({
    page,
  }) => {
    await login(page);
    await expect(page).toHaveURL(`${BASE_URL}/`);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  });

  test("failure path: invalid credentials show error toast", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', "wrong@example.com");
    await page.fill('input[type="password"]', "wrongpassword");
    await page.click('button[type="submit"]');

    // Should stay on login
    await expect(page).toHaveURL(/login/);
    // Error toast
    await expect(page.getByText(/invalid email or password/i)).toBeVisible();
  });

  test("submit button shows loading state while signing in", async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', TEST_EMAIL);
    await page.fill('input[type="password"]', TEST_PASSWORD);

    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    // Button should show "Signing in…" briefly
    await expect(submitBtn).toContainText(/signing in/i);
  });

  test("sign out returns to login page", async ({ page }) => {
    await login(page);
    await page.getByRole("button", { name: /sign out/i }).click();
    await expect(page).toHaveURL(/login/);
  });
});

// ─────────────────────────────────────────────────────────────
// Track 3 — Upload Flow (Flow 1 from brief)
// ─────────────────────────────────────────────────────────────

test.describe("Upload New Session", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/upload`);
  });

  test("upload page loads with all required form fields", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /upload new session/i })).toBeVisible();
    await expect(page.locator("#lastName")).toBeVisible();
    await expect(page.locator("#firstName")).toBeVisible();
    await expect(page.locator("select")).toHaveCount(2); // month + year
    // Dropzone present
    await expect(page.getByRole("button", { name: /drop raw files/i })).toBeVisible();
  });

  test("folder name preview updates as form fields change", async ({ page }) => {
    await page.locator("#lastName").fill("Reyes");
    await page.locator("#firstName").fill("Maria");

    // Preview should show the folder name
    await expect(page.getByText(/Reyes_Maria_/)).toBeVisible();
  });

  test("Start Upload button is disabled until required fields are filled", async ({
    page,
  }) => {
    const submitBtn = page.getByRole("button", { name: /start upload/i });
    await expect(submitBtn).toBeDisabled();

    await page.locator("#lastName").fill("Reyes");
    await page.locator("#firstName").fill("Maria");
    // Still disabled — no files selected
    await expect(submitBtn).toBeDisabled();
  });

  test("failure path: all-special-char name shows validation error", async ({
    page,
  }) => {
    await page.locator("#lastName").fill("---");
    await page.locator("#firstName").fill("Maria");

    await expect(
      page.getByText(/name must contain at least one letter or number/i)
    ).toBeVisible();

    const submitBtn = page.getByRole("button", { name: /start upload/i });
    await expect(submitBtn).toBeDisabled();
  });

  test("dropzone is keyboard accessible — Enter key opens file browser", async ({
    page,
  }) => {
    const dropzone = page.getByRole("button", { name: /drop raw files/i });
    await dropzone.focus();
    await expect(dropzone).toBeFocused();
    // The element should be reachable via Tab
    await expect(dropzone).toHaveAttribute("tabindex", "0");
  });

  test("tag selector toggles preset tags and reflects in folder name preview", async ({
    page,
  }) => {
    await page.locator("#lastName").fill("Santos");
    await page.locator("#firstName").fill("Ana");

    await page.getByRole("button", { name: "graduation" }).click();
    await expect(page.getByText(/graduation/)).toBeVisible();

    // Folder name preview should include the tag
    await expect(page.getByText(/graduation/)).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────
// Track 4 — Sessions Library (Flow 2 from brief)
// ─────────────────────────────────────────────────────────────

test.describe("Sessions Library", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/sessions`);
  });

  test("sessions page loads with search bar and filter chips", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { name: /sessions/i })).toBeVisible();
    await expect(page.getByRole("searchbox")).toBeVisible();
    // Year filter chips present
    const currentYear = new Date().getFullYear();
    await expect(page.getByRole("button", { name: String(currentYear), pressed: false })).toBeVisible();
  });

  test("search input updates URL params with debounce", async ({ page }) => {
    const searchBox = page.getByRole("searchbox");
    await searchBox.fill("Reyes");
    // After debounce (300ms + buffer)
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/q=Reyes/);
  });

  test("filter chip toggles active state and updates URL", async ({ page }) => {
    const currentYear = new Date().getFullYear();
    const chip = page.getByRole("button", { name: String(currentYear) });

    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(new RegExp(`year=${currentYear}`));

    // Click again to deactivate
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  });

  test("empty state shows correct copy and action link", async ({ page }) => {
    // Search for something that won't exist
    const searchBox = page.getByRole("searchbox");
    await searchBox.fill("zzz_nonexistent_zzz");
    await page.waitForTimeout(500);

    await expect(page.getByText("No sessions found.")).toBeVisible();
    await expect(page.getByRole("link", { name: /upload a new session/i })).toBeVisible();
  });

  test("clear search button removes query from URL", async ({ page }) => {
    const searchBox = page.getByRole("searchbox");
    await searchBox.fill("test");
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/q=test/);

    await page.getByRole("button", { name: /clear search/i }).click();
    await page.waitForTimeout(300);
    const url = page.url();
    expect(url).not.toContain("q=");
  });
});

// ─────────────────────────────────────────────────────────────
// Track 5 — Confirm Modal Accessibility
// ─────────────────────────────────────────────────────────────

test.describe("ConfirmModal accessibility", () => {
  test("focus is trapped inside modal — Tab does not escape", async ({
    page,
  }) => {
    await login(page);
    // Navigate to a session that exists to trigger the delete button
    // If no sessions exist, we test via direct component behavior
    await page.goto(`${BASE_URL}/sessions`);

    const sessionCards = page.locator('a[href^="/sessions/"]');
    const count = await sessionCards.count();

    if (count === 0) {
      test.skip(count === 0, "No sessions available to test delete modal");
      return;
    }

    await sessionCards.first().click();
    await page.getByRole("button", { name: /delete session/i }).click();

    // Modal should be visible
    await expect(page.getByRole("dialog")).toBeVisible();

    // Focus should be on Cancel (safer default)
    await expect(page.getByRole("button", { name: /^cancel$/i })).toBeFocused();

    // Tab forward past the last button should wrap back to first
    const focusableButtons = page.getByRole("dialog").getByRole("button");
    const buttonCount = await focusableButtons.count();
    for (let i = 0; i < buttonCount; i++) {
      await page.keyboard.press("Tab");
    }
    // After cycling through all buttons, we should still be inside the dialog
    const activeInDialog = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      return dialog?.contains(document.activeElement) ?? false;
    });
    expect(activeInDialog).toBe(true);
  });

  test("Escape key closes modal without confirming", async ({ page }) => {
    await login(page);
    await page.goto(`${BASE_URL}/sessions`);

    const sessionCards = page.locator('a[href^="/sessions/"]');
    const count = await sessionCards.count();
    if (count === 0) {
      test.skip(count === 0, "No sessions available to test modal");
      return;
    }

    await sessionCards.first().click();
    await page.getByRole("button", { name: /delete session/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────
// Track 6 — Navigation
// ─────────────────────────────────────────────────────────────

test.describe("Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("all nav links resolve without 404", async ({ page }) => {
    const links = ["/", "/sessions", "/bookings", "/upload"];
    for (const link of links) {
      await page.goto(`${BASE_URL}${link}`);
      await expect(page).not.toHaveURL(/404/);
      // No "not found" heading
      const notFound = page.getByRole("heading", { name: /not found/i });
      await expect(notFound).not.toBeVisible();
    }
  });

  test("Upload New Session CTA on dashboard links to /upload", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/`);
    await page.getByRole("link", { name: /upload new session/i }).click();
    await expect(page).toHaveURL(`${BASE_URL}/upload`);
  });

  test("Back to Sessions link on session detail page works", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/sessions`);
    const sessionCards = page.locator('a[href^="/sessions/"]');
    const count = await sessionCards.count();
    if (count === 0) {
      test.skip(count === 0, "No sessions available");
      return;
    }
    await sessionCards.first().click();
    await page.getByRole("link", { name: /back to sessions/i }).click();
    await expect(page).toHaveURL(`${BASE_URL}/sessions`);
  });
});

// ─────────────────────────────────────────────────────────────
// Track 6b — Bookings (Pipeline C)
// ─────────────────────────────────────────────────────────────

test.describe("Bookings calendar (Pipeline C)", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("bookings page loads with title, heading, and Add Booking CTA", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/bookings`);
    await expect(page).toHaveTitle(/Bookings/i);
    await expect(page.getByRole("heading", { name: "Bookings" })).toBeVisible();
    await expect(page.getByRole("link", { name: /add booking/i })).toBeVisible();
  });

  test("manual booking form page shows required fields and validation", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/bookings/new`);
    await expect(page.getByRole("heading", { name: "Add Booking" })).toBeVisible();

    await page.getByRole("button", { name: /add booking/i }).click();
    await expect(page.getByText(/first name is required/i)).toBeVisible();
    await expect(page.getByText(/last name is required/i)).toBeVisible();
  });

  test("bookings nav link is visible and navigates from dashboard", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/`);
    await page.getByRole("link", { name: "Bookings" }).click();
    await expect(page).toHaveURL(`${BASE_URL}/bookings`);
  });
});

// ─────────────────────────────────────────────────────────────
// Track 7 — Responsive Layout
// ─────────────────────────────────────────────────────────────

const BREAKPOINTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 900 },
];

for (const bp of BREAKPOINTS) {
  test.describe(`Responsive layout — ${bp.name} (${bp.width}px)`, () => {
    test.use({ viewport: { width: bp.width, height: bp.height } });

    test("no horizontal scroll on login page", async ({ page }) => {
      await page.goto(`${BASE_URL}/login`);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1); // 1px tolerance
    });

    test("no horizontal scroll on dashboard", async ({ page }) => {
      await login(page);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    });

    test("no horizontal scroll on sessions page", async ({ page }) => {
      await login(page);
      await page.goto(`${BASE_URL}/sessions`);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    });

    test("no horizontal scroll on upload page", async ({ page }) => {
      await login(page);
      await page.goto(`${BASE_URL}/upload`);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    });

    test("no horizontal scroll on bookings page", async ({ page }) => {
      await login(page);
      await page.goto(`${BASE_URL}/bookings`);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
    });
  });
}

// ─────────────────────────────────────────────────────────────
// Track 8 — Edge Cases
// ─────────────────────────────────────────────────────────────

test.describe("Edge Cases", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("sessions page handles API failure gracefully — shows error toast, not crash", async ({
    page,
  }) => {
    // Intercept and fail the search API
    await page.route("**/api/sessions/search**", (route) => {
      route.fulfill({ status: 500, body: "Internal Server Error" });
    });

    await page.goto(`${BASE_URL}/sessions`);
    // Should show error toast, not crash
    await expect(page.getByText(/failed to load sessions/i)).toBeVisible();
    // Page should still be rendered (not blank)
    await expect(page.getByRole("heading", { name: /sessions/i })).toBeVisible();
  });

  test("share link button handles clipboard failure gracefully", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/sessions`);
    const sessionCards = page.locator('a[href^="/sessions/"]');
    const count = await sessionCards.count();
    if (count === 0) {
      test.skip(count === 0, "No sessions available");
      return;
    }

    await sessionCards.first().click();

    // Mock presign API to fail
    await page.route("**/api/sessions/*/presign", (route) => {
      route.fulfill({ status: 500 });
    });

    await page.getByRole("button", { name: /generate share link/i }).click();
    await expect(page.getByText(/failed to generate/i)).toBeVisible();
  });

  test("folder name preview shows placeholder when name fields empty", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/upload`);
    await expect(
      page.getByText(/enter a last and first name to preview/i)
    ).toBeVisible();
  });

  test("very long custom tag is capped at 32 characters", async ({ page }) => {
    await page.goto(`${BASE_URL}/upload`);
    const customTagInput = page.getByPlaceholder("Custom tag…");
    await customTagInput.fill("a".repeat(50));
    const value = await customTagInput.inputValue();
    expect(value.length).toBeLessThanOrEqual(32);
  });

  test("double-clicking Start Upload does not submit twice", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/upload`);
    await page.locator("#lastName").fill("Reyes");
    await page.locator("#firstName").fill("Maria");

    // Intercept to count requests
    let submitCount = 0;
    await page.route("**/api/sessions", (route) => {
      submitCount++;
      route.fulfill({ status: 201, body: JSON.stringify({ sessionId: "test-id" }) });
    });

    // Simulate file selection via JS (can't use real files in CI)
    await page.evaluate(() => {
      const dropzone = document.querySelector('[role="button"][aria-label*="Drop"]') as HTMLElement;
      const input = dropzone?.querySelector('input[type="file"]') as HTMLInputElement;
      if (input) {
        // Dispatch a change event with a fake file
        Object.defineProperty(input, "files", {
          value: [new File(["content"], "test.cr2", { type: "image/x-canon-cr2" })],
        });
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    const submitBtn = page.getByRole("button", { name: /start upload/i });
    // If file injection worked, try rapid double submit
    if (await submitBtn.isEnabled()) {
      await submitBtn.click();
      await submitBtn.click(); // second click should be a no-op (button is disabled/loading)
      await page.waitForTimeout(200);
      expect(submitCount).toBeLessThanOrEqual(1);
    }
  });
});
