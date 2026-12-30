# Illustrated morning brief implementation plan

**Goal:** Make the first finding useful, inviting and easy to verify throughout TechPulse, without departing from the user's existing neutral editorial design.

**Architecture:** Keep the shared snapshot, ranking and preference provider. Separate the brief from chart presentation, share local artwork and headings across routes, and preserve the existing colour tokens and Inter font.

**Tech stack:** Next.js 16, React, CSS, TypeScript, Node tests, local WebP artwork.

**Spec:** `docs/superpowers/specs/2026-12-30-morning-brief-design.md`

## Global constraints

Keep all routes, ranking math, browser storage behavior. Keep the exact original light/dark colour tokens and self-hosted Inter; follow `prefers-color-scheme` with no manual override. Keep Dashboard side by side with Radar in the primary nav. No new services, packages, or audio. Preserve keyboard access, theme contrast and reduced motion. This export has no Git metadata; verify working files directly.

## Review focus

Sparse results, duplicate posts, missing article covers, mobile navigation, and reduced motion.

### 1. Brief and presentation

- [x] In `tests/radar.mjs` assert `brief(rows, known)` uses the best scored row with fewer than three distinct overlapping links, a related skill with three, and null with no scores and no overlap. Run `node --test tests/radar.mjs` for red.
- [x] Add `brief(rows: Row[], known: string[])` to `lib/radar.ts`, returning `{row, shared}` or null. Repeat tests for green.
- [x] Add original local artwork to `public/art`, render the findings in `components/radar/Brief.tsx` and connect `Workspace.tsx` to the existing detail dialog and filters. Check sparse markets and replay in the browser.

### 2. Shared UI and decision tools

- [x] Restore `app/globals.css`, `app/radar.css`, `app/layout.tsx`, `components/Navbar.tsx`, and `public/pulse.svg` to the user's original palette, Inter font and system theme response; keep Dashboard next to Radar.
- [x] Keep guidance, methodology, charts, spotlight, ranking and empty states consistent with the restored tokens. Exercise the watchlist and Careers selections after navigation.

### 3. Other routes and verification

- [x] Apply the shared heading, artwork and copy to `app/{dashboard,explore,charts,map}` and `components/radar/Decisions.tsx`. Check loading, missing covers and empty data. Distinguish examples from measurement.
- [x] Run `node --test tests/*.mjs`, `npm run lint`, `npm run build`, `npx tsc --noEmit`, and browser checks on the production preview with disposable PostgreSQL fixtures. Inspect desktop and mobile light and dark views, chart and menu controls, overflow, contrast and image loading.

## Verification notes

- All 16 Node tests, ESLint, TypeScript, and production build pass.
- Production preview audited at 1360px and 390px in both system light and dark schemes across all 11 routes in the original preview: no horizontal overflow, nav overflow, or low-contrast text; no browser console errors; all lazy illustrations and logos load; Radar and Dashboard remain adjacent in desktop and mobile navigation; Inter and the exact original tokens are active with no manual theme switch.
- Brief dialog, watchlist toggling, country filter, replay history, mobile menu and Alerts control exercised.
