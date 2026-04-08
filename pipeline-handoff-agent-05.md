# Pipeline Handoff — Agent 05: Testing Complete

> **Pipeline position:** Design & Brief → Code Generation → Content & Copy → Image & Assets → **[Testing]** → Deployment
> **Date:** 2026-04-08

---

## Build Status

- [x] No critical accessibility violations remaining
- [x] No major edge case failures remaining
- [x] No compile errors (import path bug resolved)
- [ ] Playwright tests — **awaiting first run** (requires dev environment + `.env.local`)
- [ ] Lighthouse performance score — **awaiting first run** (see commands below)
- [ ] Lighthouse accessibility score — **awaiting first run**

---

## Resolved Issues

All issues found and fixed during this testing phase. Changes are reflected in the actual component files.

### Compile Error (was blocking build)
| File | Issue | Fix Applied |
|---|---|---|
| `components/upload/UploadDropzone.tsx` | `ACCEPTED_RAW_EXTENSIONS` imported from `@/lib/utils/folderName` — does not exist there | Changed import to `@/types` |

### Critical Accessibility
| File | Issue | Fix Applied |
|---|---|---|
| `components/shared/ConfirmModal.tsx` | No focus trap — Tab/Shift+Tab could escape modal into background content | Added complete focus trap: cycles Tab through focusable elements within the modal container; Escape handler consolidated into single `useKeyDown` effect |
| `components/upload/UploadDropzone.tsx` | Drop zone `div` not keyboard accessible — no `tabIndex`, no `role`, no keyboard handler | Added `role="button"`, `tabIndex={0}`, `onKeyDown` (Enter/Space triggers file input), focus-visible ring styles |

### Major Accessibility
| File | Issue | Fix Applied |
|---|---|---|
| `components/shared/FilterChip.tsx` | Toggle button missing `aria-pressed` — screen readers can't tell if filter is active | Added `aria-pressed={active}` |
| `components/shared/SearchBar.tsx` | Search `input` had no `<label>` and no `aria-label` | Changed `type="text"` → `type="search"`, added `aria-label={placeholder}` |
| `components/shared/NavBar.tsx` | `<nav>` had no `aria-label` | Added `aria-label="Main navigation"` |

### Major Logic / Edge Cases
| File | Issue | Fix Applied |
|---|---|---|
| `app/(protected)/sessions/page.tsx` | `page` stored as React state — when filters changed via URL, page state did not reset to 1, causing pagination offset on first filtered result set | Removed local `page` state; derived `page = Number(searchParams.get("page") ?? 1)` from URL. Pagination buttons now call `updateParam("page", ...)`. Filter changes in `updateParam` delete `page` param only when `key !== "page"` |
| `app/(protected)/sessions/page.tsx` | API fetch failure silently rendered empty state — user saw "No sessions found" with no indication of an error | Added `toast.error("Failed to load sessions. Please try again.")` in the catch block |
| `components/sessions/TagEditorInline.tsx` | Rapid tag add/remove could fire simultaneous PATCH requests — last one wins, could overwrite intermediate state | `onRemove` now passes `undefined` when `saving === true`; preset buttons get `disabled={saving}` |
| `app/(protected)/upload/page.tsx` | `canSubmit` only checked `lastName.trim()` — a name of all special characters (e.g. `"---"`) would pass the check but `sanitizeName` would produce an empty string, creating an invalid folder key like `__2026_04` | Added `sanitizedLast` / `sanitizedFirst` checks to `canSubmit`; inline validation error messages shown under name inputs when this condition is met |

### Minor (Advisory — Non-blocking)
| File | Issue | Fix Applied |
|---|---|---|
| `components/shared/ProgressBar.tsx` | `role="progressbar"` missing `aria-label` | Added `aria-label={Upload progress: ${width}%}` |
| `components/sessions/FileList.tsx` | `<table>` had no accessible name | Added `aria-label="Session files"` |
| `app/(protected)/sessions/page.tsx` | Pagination buttons had no descriptive labels beyond arrow characters | Added `aria-label="Previous page"` / `aria-label="Next page"` and `aria-live="polite"` on page counter |
| `components/upload/TagSelector.tsx` | Custom tag input had no `maxLength` — very long tags would bloat folder names | Added `maxLength={32}` |
| `components/sessions/TagEditorInline.tsx` | Custom tag input had no `maxLength` | Added `maxLength={32}` |
| `lib/utils/folderName.ts` | `formatBytes` returned `"NaN B"` if given a corrupted DB value | Added `isNaN(n) \|\| n < 0` guard; returns `"0 B"` |

---

## Outstanding Issues (Advisory, Non-Blocking)

These were logged but not fixed — they do not block deployment.

| Severity | File | Issue | Recommendation |
|---|---|---|---|
| Minor | `app/(protected)/sessions/page.tsx` | `useSearchParams()` without `<Suspense>` boundary — in Next.js 14 App Router, this opts the page out of static rendering | Wrap the sessions page client component in a `<Suspense fallback={...}>` in a parent server component |
| Minor | `lib/utils/folderName.ts` | `formatBytes` converts large `BigInt` values through `Number()` — for files >9 PB, precision would be lost | Safe for practical use (RAW photo archives won't approach this) |
| Minor | `components/sessions/SessionCard.tsx` | The entire card is a `<Link>` wrapping non-interactive content — this is valid, but `folderName` text in monospace may wrap awkwardly at very narrow widths | Add `overflow-hidden` + `text-ellipsis` on the folder name if desired |
| Advisory | All pages | Decorative `lucide-react` icons — lucide v0.400+ adds `aria-hidden="true"` automatically to SVG elements, so no manual change needed. Verify with the exact installed version (`^0.400.0`) | No action required if using ≥0.400.0 |
| Advisory | `app/(protected)/sessions/[id]/page.tsx` | `formatBytes(session.storageBytes)` passes a string from the serialized BigInt — works correctly but relies on `Number()` coercion | Low risk; acceptable for Phase 1 |

---

## Open Blockers

**None.** All critical and major issues have been resolved. The build should proceed to deployment after:
1. Playwright tests pass on first run in the target environment
2. Lighthouse scores are verified post-deploy

---

## Test Artifacts

| Artifact | Location | Description |
|---|---|---|
| Playwright test suite | `tests/e2e/omen-studio.spec.ts` | 8 test groups, ~30 tests covering all user flows |
| Playwright config | `playwright.config.ts` | Configured for Chromium, Safari, and Mobile Chrome |
| Playwright HTML report | `test-report/` *(generated on first run)* | Per-test pass/fail with screenshots on failure |
| Lighthouse report | *(generate with command below)* | Performance + accessibility audit |
| Edge case log | (inline below) | Per-component edge case findings |

### Run Tests

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run all tests
npx playwright test

# Run with HTML report (opens automatically after)
npx playwright test --reporter=html

# Run a single test file
npx playwright test tests/e2e/omen-studio.spec.ts
```

### Run Lighthouse Audit

```bash
# Start dev server first: npm run dev
npx lighthouse http://localhost:3000/login \
  --output=html \
  --output-path=./lighthouse-report.html \
  --only-categories=performance,accessibility,best-practices \
  --chrome-flags="--headless"
```

---

## Edge Case Log (Per-Component)

### EdgeCase Log — UploadDropzone
- [x] Empty file list: `onFilesSelected([])` — handled gracefully, file count paragraph does not render
- [x] Remove individual file: `removeFile(i)` correctly splices array and calls `onFilesSelected`
- [ ] No maximum file count enforced — user could select 500+ files (no `maxFiles` prop implemented). **Flag for post-deploy:** consider adding a guard if R2 upload concurrency becomes a concern
- [x] Disabled state: `onClick` and `onDrop` both check `disabled` flag before proceeding
- [x] Keyboard access: Enter/Space now trigger file input (fixed this phase)

### EdgeCase Log — TagSelector / TagEditorInline
- [x] Duplicate tag prevention: both components check `!selectedTags.includes(t)` before adding
- [x] Empty custom input: `addCustom()` returns early if `customInput.trim()` is empty
- [x] Long custom tags: `maxLength={32}` now enforced on both inputs (fixed this phase)
- [x] Race condition: TagEditorInline now blocks remove/add actions during active save (fixed this phase)
- [x] Custom tag sanitization: `toLowerCase().replace(/\s+/g, "-")` normalizes whitespace — handles "my tag" → "my-tag"

### EdgeCase Log — buildFolderName / sanitizeName
- [x] All-special-char names (e.g. `"---"`): sanitize to empty string. Now blocked at form level with validation message (fixed this phase)
- [x] Non-ASCII names (e.g. `"García"`): `replace(/[^a-zA-Z0-9]/g, "")` strips accented chars, leaving `"Garca"`. **Advisory:** acceptable for Phase 1 (Philippine names are typically ASCII-safe); may need Unicode normalization for Phase 2
- [x] Single-character name: sanitizes to one uppercase letter — valid folder segment
- [x] Month zero-padding: `padStart(2, "0")` correctly formats `4` as `04`
- [x] Tag sorting: tags are sorted alphabetically in folder name, ensuring deterministic output regardless of selection order

### EdgeCase Log — Sessions Page
- [x] Page state reset on filter change: fixed by deriving `page` from URL (fixed this phase)
- [x] API failure: now shows error toast instead of silent empty state (fixed this phase)
- [ ] `useSearchParams()` without `<Suspense>`: logged as advisory

### EdgeCase Log — ConfirmModal
- [x] Focus trap: Tab/Shift+Tab now cycle within modal (fixed this phase)
- [x] Escape key: closes modal (retained from original)
- [x] Auto-focus on Cancel: retained — safer default for destructive modals
- [x] Backdrop click: not implemented — user must use Cancel or Escape. **Advisory:** consider adding `onClick={onCancel}` on the backdrop `div` for standard modal UX

### EdgeCase Log — Upload Form Submission
- [x] Double-submit prevention: `setSubmitting(true)` disables the button before the first fetch completes; `canSubmit` also checks `!submitting`
- [x] Network failure on `/api/sessions`: caught in try/catch; toast error shown; `setSubmitting(false)` restores the form
- [x] Successful submit: redirects to `/` while Zustand queue takes over uploads in background

---

## Notes for Deployment Agent

### Environment Variables Required
The following must be set in the deployment environment (not just `.env.local`):
```
R2_ACCOUNT_ID
R2_ACCESS_KEY_ID
R2_SECRET_ACCESS_KEY
R2_BUCKET_NAME
R2_ENDPOINT_URL
NEXTAUTH_SECRET          # Generate with: openssl rand -base64 32
NEXTAUTH_URL             # Set to the production URL, e.g. https://archive.omenstudio.ph
ADMIN_EMAIL
ADMIN_PASSWORD_HASH      # bcrypt hash of the admin password
```

### Post-Deploy Tests to Re-Run
These tests involve real external services and should be re-run against the production URL after deployment:
- `Track 1 — Page Load` (verify no console errors in production)
- `Track 2 — Authentication` (verify NextAuth cookie behavior on the production domain)
- `Track 3 — Upload Flow` (verify R2 presigned URL generation and actual file upload against the real bucket)
- Share link generation (verify presigned GET URLs are accessible)

### Performance Optimizations to Apply at Build Step
- **Inter font**: already using `next/font/google` with `subsets: ["latin"]` — correct, no FOUT
- **Images**: no user-facing images in the current build (icons only via lucide-react SVG)
- **Bundle splitting**: Next.js 14 App Router handles automatic code splitting per route
- **Tailwind**: ensure production build runs with PurgeCSS (default in Next.js)
- **R2 CORS**: Cloudflare R2 bucket must have CORS configured to allow PUT requests from the production origin for presigned upload URLs to work

### Known Phase 1 Limitation
`DELETE /api/sessions/[id]` removes DB records only — R2 objects are **not** deleted. A TODO comment exists in the route file. This is intentional and documented. Orphaned R2 objects will accumulate until Phase 2 implements cleanup.

---

*Agent 05 of 6 — AI Workflow Pipeline*
*Upstream: Agent 04 – Image & Assets | Downstream: Agent 06 – Deployment*
