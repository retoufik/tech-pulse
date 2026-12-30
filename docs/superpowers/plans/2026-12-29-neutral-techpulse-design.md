# TechPulse Neutral Editorial Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or subagent-driven-development.

**Goal:** Unify all TechPulse routes around a restrained neutral editorial dashboard and remove fake account affordances.

**Architecture:** Replace radar.css visual declarations and Navbar utility controls. Add shared neutral shell classes to legacy pages rather than changing their data behavior.

**Tech Stack:** Next.js 16, React 19, existing CSS variables.

**Spec:** `docs/superpowers/specs/2026-12-29-neutral-techpulse-design.md`

## Global Constraints
- Use neutral Charcoal, off-white and one orange accent.
- No account avatars, sign-in labels or sign-up flows.
- No decorative radial or gradient panels.
- Preserve existing data and route behavior.

## Review Focus
- Mobile navigation opens and closes without a fake profile menu.
- Legacy pages use the shared shell and no dark-mode orange-only style split.
- Watchlist copy explicitly says data is local.
- Production build and browser snapshots complete.

### Task 1: Navbar and local preferences
**Files:** Modify `components/Navbar.tsx`, `components/radar/Workspace.tsx`.
- Remove avatar and profile popover.
- Use brand, primary links, Watchlist link and mobile menu only.
- Replace “My skills” profile-style content with direct careers link and “Saved on this device” explanation.

### Task 2: Shared visual system
**Files:** Replace `app/radar.css`, modify `app/globals.css`, legacy route wrappers.
- Set charcoal, warm neutral, orange accent variables.
- Remove orbit and gradient declarations.
- Restyle panels, typography, controls and table density.
- Give legacy pages 1200px shell spacing and card treatments.

### Task 3: Verification
- Run unit tests, lint, production build and desktop/mobile browser checks.
- Confirm no TP avatar, profile menu or sign-in copy remains.
- Confirm watchlist copy accurately says local storage.
