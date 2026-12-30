> **Superseded** by `2026-12-30-open-career-platform-design.md`, which carries these decisions forward and adds the live methodology, redesign and Best Career.

# TechPulse: open catalogue, custom entries and input-injection alerts

## Intent

TechPulse currently offers 22 measured technologies (`src/lib/radar.ts`) and 7 classified countries plus Worldwide (`src/lib/preferences.ts`, `src/lib/collect.ts`). Hiring evidence comes almost entirely from Hacker News "Who is hiring?" threads, with two SmartRecruiters company boards. Someone who cares about another language, region or a language created later has no way to add it, and the comparison depends too heavily on one community's posts. At the same time, any field that accepts free text becomes an injection surface.

This change makes the catalogue open-ended without inventing data, broadens hiring evidence across public job sources with visible provenance, and gives users a clear alert when input looks like an injection attempt.

## Goals

- Offer a broad built-in list of programming languages and all ISO 3166-1 countries.
- Let a user type any new language or place name (including future ones), save it to their skills/watchlist/comparisons/filters, and see evidence that genuinely exists in the current snapshot.
- Collect hiring posts from several independent public sources beyond Hacker News, keep the source on every posting, and show the source mix in evidence and comparison.
- Warn visibly when a user enters HTML/JS, SQL, shell, URL-scheme or prompt-style instruction payloads, and reject those inputs at every server boundary.

## Non-goals and anti-goals

- No fabricated star histories, scores, or hiring counts for anything not measured.
- No live data collection or new external services in this workspace (ClickHouse/HN network access is unavailable here); no LLM or prompt features.
- No changes to the 45/35/20 score formula, GitHub star histories for the 22 measured technologies, theme tokens, Inter font, or existing routes. Adding sources necessarily changes hiring counts; those changes are attributed by source.
- No echoing raw malicious payloads back in server responses or alerts.

## Constraints

- `src/lib/snapshot.json` contains GitHub star series only for the 22 keys in `tech`, plus `jobs` (each with `title` header text and `skills`), `supply` and `issues`. A custom language can be matched in `jobs[].title` immediately, but has no measured stars until a future collection.
- `supply` (job-seeker posts) only exists in Hacker News threads and has no header text. Competition stays an HN-calibrated proxy and is documented as such.
- Public job APIs list current openings, not historical daily series. Their posts land on the snapshot's latest day; replay and older periods remain HN-backed. No API keys are required for the selected sources.
- `validatePreferences` in `src/lib/preferences.ts` is the shared boundary for browser storage; stored preferences from earlier versions must remain valid.
- `Logo` in `src/components/radar/Elements.tsx` builds `/tech/<name>.svg`; only allowlisted measured names may become image paths.
- `src/lib/collect.ts` interpolates repository names into a ClickHouse query; built-in repos stay a static allowlist and any dynamic repo must match a strict `owner/name` pattern.

## Approaches considered

1. **Open catalogue + personal additions (chosen).** Broaden built-ins, allow validated custom entries, scan existing snapshot text for immediate evidence, and keep unmeasured entries clearly labelled. Covers existing and future languages with honest data.
2. **Catalogue expansion only (rejected).** Adding more built-ins and re-collecting still leaves no way to enter a new language and cannot run without network access.
3. **Free-form search only (rejected).** Sending terms to Explore/GitHub alone leaves Radar's rankings and skills fixed.

## Design

### 1. Catalogue and matching (`src/lib/radar.ts`)

- Keep `tech` unchanged for the 22 measured technologies (same order, repos, regexes, ideas, scores).
- Add a curated `catalogue` of roughly 100 additional programming languages and closely related skills: each entry has a display name, category, literal word aliases and a short project idea, with no star history (`repo: null`). Aliases are escaped literal strings compiled into bounded word-boundary regexes; short ambiguous names use stricter boundaries. Reuse the existing `matchTech` for measured entries; add `matchAliases(text, aliases)` for catalogue/custom matching.
- Add `supplementRows(data, filters, entries)`: for each catalogue or custom language, match `data.jobs[].title` (the posting header text retained in the snapshot) within the selected period, level, industry and country, deduplicate by job URL, and return rows shaped like `rank()` rows with `stars: []`, `growth: null`, `seekers: 0`, `stage: "Unmeasured"`, `score: null`, `demandLabel: "—"`, `competitionLabel: "—"`. `supply` has no header text, so seeker counts and competition stay unavailable for these rows. Measured rows keep `rank()` output untouched.
- **Pending user decision (see below):** whether the expanded ISO countries and custom places should text-match `jobs[].title` on the shipped snapshot, or show an explicit "not classified yet" empty state.
- Emit supplemental rows only for entries with at least one matched post, so Rankings and Compare don't fill with all-dash rows. Always list custom entries in a dedicated "Your added languages" panel (Radar and Careers) with save, compare and remove actions, including ones with zero snapshot hits. Make `Details`, `Compare`, `Logo` and `Careers` independent of `tech[r.name]` so unmeasured selections never crash.
- `brief()` picks only from measured rows with a score: `recommend(rows.filter(r => r.score !== null), known)`, so custom rows never become the headline. `recommend()` and `problems()` remain unchanged; recommendation candidates may include custom rows with real matched posts.
- Merge measured and supplemental rows in one helper used by Radar, Compare, Careers, Watchlist and Spotlight.

### 2. Countries and custom entries (`src/lib/preferences.ts`)

- Expand `countries` to `["Worldwide", ...ISO 3166-1 English country names, "Other"]`. "Other" represents snapshot posts that could not be classified into one of the seven measured markets.
- Extend `Preferences` with optional `customLanguages` and `customPlaces` arrays (both default `[]`), keeping existing saved preferences valid:
  - `customLanguages`: max 25 entries of `{name, aliases?, repo?}`; name 1–40 chars of Unicode letters, digits, space and `+ # . - _`; up to 5 aliases with the same rules; optional `repo` matching `^[A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100}$`. Names must not collide with existing `tech` or `catalogue` names.
  - `customPlaces`: max 25 place names (country, region or city) with the same safe-text rules. Selecting one as the country filter filters posting header text by case-insensitive word boundary and is labelled as a text match in the UI.
- `validatePreferences` validates and normalizes all fields, caps array lengths and deduplicates; invalid or unsafe input returns `null` (400 from the API, ignored from `localStorage`).
- `saved` and `skills` accept measured, catalogue or custom language names; `filters.country` accepts Worldwide, an ISO country, "Other" or a custom place.

### 3. Interface

- Country selector stays keyboard-accessible; the expanded native `<select>` supports browser type-ahead. Add an "Add a place…" action and an "Add a language…" action (Radar rankings toolbar, Careers skills panel, Compare selector and Filter dialog) opening one shared dialog with name, optional aliases and optional reference repo.
- Keep the existing warm paper/charcoal/orange tokens, Inter font, system-driven theme, and Radio/Dashboard side-by-side navigation.
- `Logo` renders the existing SVG only for the 22 measured names; every other entry gets a calm monogram badge, so no untrusted string reaches an image path.
- Unmeasured rows show: matched hiring posts from snapshot text, "No GitHub star history measured yet", a project suggestion (curated for catalogue entries, generic for custom entries) and a safe link to GitHub search. Empty country results say plainly when hiring data has not been classified for that market yet.
- **Decision A (confirmed):** Country/city aliases for unclassified ISO countries work like custom places — text-match `jobs[].title` at display time for both measured and supplemental rows, labelled "matched in posting text, not classified". Classified markets continue to use `p.country` first so classified data is never hidden.
- Every hiring-post link shows a compact source label (e.g. HN, Remotive, RemoteOK, Arbeitnow, SmartRecruiters, Greenhouse). Add a source facet in the Radar filters ("All sources", "Community", "Remote boards", "Company boards") and a source breakdown in the details dialog and Compare panels, so a comparison never looks like it came from one site alone.
- Custom entries can be removed; removal also cleans `saved`, `skills` and `filters.country`.

### 4. Input-injection guard and alerts (`src/lib/input-safety.ts`)

A shared synchronous `inspectInput(value, field)` runs on both client and server with field-specific character rules so legitimate text is never broken:

- **Names, aliases and places** (Unicode letters, digits, space, `+ # . - _`): flag HTML/script/attribute payloads (`<script`, `<img`, `onerror=`, `<svg`, `javascript:`, `data:text/html`), SQL/shell/JS fragments (`UNION SELECT`, `; DROP TABLE`, `' OR 1=1`, `$(`, backticks, `&&`, `|`), control characters and prompt-style instructions (`ignore previous instructions`, `system prompt`, `you are now`, `bypass`, `jailbreak`).
- **Search terms and article titles** (free text, including apostrophes, spaces and `|`): flag script/SQL/shell/instruction payloads and control characters, while allowing ordinary words and punctuation.
- **URLs**: require `http(s)` for tracked links; never allow `javascript:` or `data:`.

It returns a boolean and a short category label, never the raw payload. Client inputs show a live `role="alert"` warning — "That looks like code or an instruction, not a name. Please enter just the language or place name." — and block submission.

Server boundaries enforce the same checks independently:

- `validatePreferences` rejects unsafe names, aliases, places and repos with 400 `{error:"unsafe_input"}`; `PreferencesProvider` shows a dedicated `role="alert"` injection warning on that response.
- `/api/track` validates `type`, bounds `term`/`title`/`source` lengths, requires `http(s)` URLs for `click` and rejects injection patterns before storing or rendering trending lists.
- `/api/news?q=`, `/api/devto?tag=` and `/api/github?query=` keep free-text Explore searches but reject injection payloads (400). For `/api/github`, the GitHub `topic:`/`language:` qualifier is only used when the term is a safe allowlisted language or matches `^[a-z0-9][a-z0-9._-]{0,38}$`; otherwise free-text queries are rejected with 400 rather than concatenated into a search string.

No `innerHTML`, `eval`, dynamic `RegExp` from raw user input, or SQL concatenation is introduced. React output encoding remains the rendering boundary.

### 5. Multi-source job collection (`src/lib/collect.ts`, `src/lib/sources.ts`)

Add a `source` string to each `Job` (and optional `company`), plus `sources` metadata on `Snapshot` listing which adapters succeeded and when, so the UI can show provenance and honest coverage.

Static, allowlisted public adapters (no API keys, no user-supplied URLs, `https` only, `redirect: "error"`, bounded timeouts and response size, HTML stripped from titles/tags, `https` URL validation, dedupe by normalized URL):

- **Hacker News Algolia** (existing): historical "Who is hiring" jobs and "Who wants to be hired" supply; keeps daily history and competition calibration.
- **SmartRecruiters** (existing ALTEN/Devoteam, plus a small static company list): structured postings with country codes and release dates.
- **Remotive** (`/api/remote-jobs`): remote job feed with `publication_date`, `candidate_required_location`, `tags` and `url`.
- **RemoteOK** (`/api`): remote job feed with `date`, `location`, `position`, `tags` and `url`; skip the legal notice entry.
- **Arbeitnow** (`/api/job-board-api`, `data` array): European job feed with `created_at` epoch, `location`, `tags` and `url`; use title/tags only, never the multi-megabyte HTML descriptions.
- **Greenhouse company boards** (small static allowlist such as Stripe, Datadog, Cloudflare, Vercel, Figma, Airtable, Coinbase): `title`, `location.name`, `first_published` and `absolute_url`.

Adapter rules:
- Match skills with `matchTech` plus built-in catalogue aliases on `title + tags`; store only short sanitized `title`, `skills`, `level`, `industry`, `country` (classified by the expanded ISO `markets` map), `day`, `url`, `source` and `company`.
- Classify `day` with the existing `dayIndex`; current-opening feeds land on the latest snapshot day. Cap per-source postings (e.g. 1,000 each) so the snapshot stays modest.
- Degrade gracefully: if one adapter fails or returns malformed data, record it in `sources` and continue; fail the collection only if no usable hiring source succeeds.
- Extend the static `markets` classifier to cover all ISO countries using names and common city/alias patterns; unmatched headers remain "Other".
- Keep the ClickHouse repository list a static escaped allowlist of measured repos, and extend `matchTech` to built-in catalogue aliases for future collections.
- Per-user custom languages remain personal evidence-scan entries with an optional reference repo recorded in preferences; shared server-side collection of arbitrary user repos is a documented follow-up requiring a shared registry and rate limiting.

**Ranking and comparison with multiple sources:** `rank()` keeps the 45/35/20 formula but reads `jobs` from all sources; competition continues to be calibrated against HN posts + HN supply and is labelled as an estimate in the methodology. `Compare` and `Details` add a source breakdown (`3 HN · 5 remote boards · 2 company boards`) and let the reader inspect postings per source, so a higher job count from a broad source is never mistaken for HN consensus.

## Verification

- Extend `src/tests/radar.mjs` and add `src/tests/input-safety.mjs` and `src/tests/sources.mjs`: safe/unsafe custom names, alias escaping, supplemental evidence rows, country expansion, backward-compatible preferences, injection payloads across auth/preferences/track inputs, and source adapter normalization using saved response fixtures (no live network in tests).
- Run `node --test tests/*.mjs`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- Refresh the snapshot once from the live public sources if reachable, keeping the existing 795-day star histories; verify source counts, dedupe and provenance labels.
- Exercise the production preview in browser: adding/removing a custom language and place, live injection alerts in both dark and light schemes, source facets and breakdowns in Radar/Details/Compare, desktop and mobile overflow/contrast.

## Left to the builder

Exact built-in catalogue entries, wording of empty states, component boundaries for the shared add-entry dialog, and CSS class names consistent with `src/app/radar.css`.
