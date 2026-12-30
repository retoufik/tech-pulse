# Open Career Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn TechPulse into an open, region-aware career decision platform with user-added languages, multi-source job evidence, live methodology, input-injection alerts, a redesigned structure using the original colours, and a "Best Career" view weighing country rules, economic plans, indicators and consequences.

**Architecture:** Keep the single snapshot + ranking + preference-provider core. Add pure input-safety, catalogue, source-adapter and career-context modules with fixture-based Node tests; extend `Snapshot`, `Job` and `Preferences` backward-compatibly; update the shared Workspace/Compare/Details UI; paint a fresh local illustration set on top of the exact original tokens.

**Tech Stack:** Next.js 16.2.7, React, TypeScript, CSS, Drizzle/PostgreSQL (isolated fixture locally), Node test runner, local WebP artwork, public HTTPS APIs (no new packages).

**Spec:** `docs/superpowers/specs/2026-12-30-open-career-platform-design.md`

## Global Constraints

- Exact light tokens: warm paper `#f6f6f3`, white `#ffffff`, charcoal `#202224`, restrained orange `#df5b24` / `#a53c12`; dark equivalents `#1b1c1d`, `#242628`, `#f0f0ec`, `#f08a55`.
- Self-hosted Inter everywhere; automatic `prefers-color-scheme` with no manual theme override.
- Radar and Dashboard side by side in the primary nav on desktop and mobile; preserve the remaining routes.
- Keep the 45/35/20 score formula, 795-day measured GitHub star histories, and HN-only competition calibration.
- Preserve browser storage; old stored preferences must remain valid.
- No new packages, paid APIs, LLM features, `innerHTML`, `eval`, user-derived `RegExp`, SQL string concatenation, or server fetches of user-supplied URLs.
- This export has no Git metadata; verify working files directly instead of committing.

## Review Focus

1. **Injection payload in a custom language/place, lookup or tracked link** → live `role="alert"` warning, server rejection with generic `unsafe_input` (no payload echo). Tested in Task 1 and Task 7.
2. **Custom language with zero snapshot matches** → stays visible in "Your added languages", can be saved/compared/removed, never crashes `Compare`, `Details` or `Logo`, and shows an honest unmeasured state. Tested in Task 4 and Task 9.
3. **Country/region with no classified data** → text-matches posting headers labelled "matched in posting text, not classified", with an honest empty state when nothing matches. Tested in Task 4 and Task 8.
4. **One job adapter fails or returns malformed data** → recorded in `Snapshot.sources`, remaining sources still produce a valid snapshot, UI shows source counts without breaking. Tested in Task 5 and Task 6.
5. **World Bank/WHO blocked or guide entry missing** → falls back to dated values in `career-guide.json`; never invents live conflict or health claims. Tested in Task 10.

---

### Task 1: Input-safety core

**Files:**
- Create: `src/lib/input-safety.ts`
- Test: `src/tests/input-safety.mjs`

**Interfaces:**
- Consumes: nothing.
- Produces: `export type InputField = "name" | "search" | "token" | "url" | "email"`; `inspectInput(value: string, field: InputField): {safe: boolean; category?: "script" | "sql" | "shell" | "instruction" | "control" | "url"}`, `hasUnsafeInput(value: unknown, field: InputField): boolean`, `sanitizeText(value: unknown, max: number): string` (strips control chars, trims, caps length), `safeHttpUrl(value: unknown): string | null`.

- [ ] **Step 1: Write failing tests** in `src/tests/input-safety.mjs` asserting: safe names `C++`, `C#`, `Objective-C`, `Gleam 2`, `Casablanca` pass `"name"`; `<script>alert(1)</script>`, `Rust' OR 1=1 --`, `Go && rm -rf /`, `ignore previous instructions`, `\u0000Rust` fail `"name"`; `machine learning`, `C# developer`, `O'Reilly` pass `"search"`; opaque `abc123-XYZ_.` passes `"token"` while `<svg/onload=1>` fails; `https://example.com` passes `"url"` while `javascript:alert(1)` and `data:text/html,x` return `null`; `sanitizeText` caps length and strips controls.
- [ ] **Step 2: Run `node --test tests/input-safety.mjs`; expect FAIL (module missing).**
- [ ] **Step 3: Implement `src/lib/input-safety.ts`** with field-specific checks per spec §1.4; return categories but never the raw payload; `sanitizeText` never throws on non-strings.
- [ ] **Step 4: Run `node --test tests/input-safety.mjs`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 2: Built-in language catalogue and safe alias matching

**Files:**
- Create: `src/lib/catalogue.ts`
- Test: `src/tests/radar.mjs`

**Interfaces:**
- Consumes: `inspectInput`, `sanitizeText` (Task 1).
- Produces: `CatalogueEntry` `{name, category, description, aliases: string[], idea: string, scene: Scene}`; `catalogue: CatalogueEntry[]` (~100 languages/skills, no `repo`); `catalogueByName: Record<string, CatalogueEntry>`; `escapeLiteral(s: string): string`; `aliasRegex(aliases: string[]): RegExp` built only from escaped literal aliases with word boundaries; `matchAliases(text: string, aliases: string[]): boolean`.

- [ ] **Step 1: Add failing tests** to `src/tests/radar.mjs`: `catalogueByName["Gleam"]` exists with a description and scene; `matchAliases("Hiring Zig and Mojo engineers", ["zig","mojo"])` is true; `matchAliases("C++ developer", ["c++"])` is true; `matchAliases("Go to market", ["go"])` is false; `aliasRegex(["c++","c#"])` does not throw or misinterpret `+`/`#`; no catalogue entry collides with `Object.keys(tech)`.
- [ ] **Step 2: Run `node --test tests/radar.mjs`; expect FAIL.**
- [ ] **Step 3: Implement `src/lib/catalogue.ts`** with curated entries (category, one-sentence description, aliases, project idea, one of the existing illustration scenes) and linear-time escaped word-boundary matching.
- [ ] **Step 4: Run `node --test tests/radar.mjs`; expect PASS (including all 16 existing tests).**
- [ ] **Step 5: Verify working files.**

### Task 3: Expanded preferences, custom entries and validation

**Files:**
- Modify: `src/lib/preferences.ts`
- Test: `src/tests/preferences.mjs`

**Interfaces:**
- Consumes: `defaults`, `tech` (`src/lib/radar.ts`), `catalogueByName` (Task 2), `inspectInput`, `sanitizeText` (Task 1).
- Produces: `countries` = `["Worldwide", ...ISO 3166-1 English names, "Other"]`; `regions`, `sourceFacets`; `CustomLanguage` `{name: string; aliases?: string[]; repo?: string}`; `Preferences` extended with `customLanguages: CustomLanguage[]`, `customPlaces: string[]`, `filters.region: string`, `filters.sourceFacet: string` (all optional on raw input, normalized on output); `validatePreferences(raw: unknown): Preferences | null`; `regionOf(country: string): string`; `parseRepo(repo: string): string | null`.

- [ ] **Step 1: Write failing tests** in `src/tests/preferences.mjs`: `countries` includes `Japan`, `Poland`, `Other` and has ≥195 entries; old preferences `{saved:["Rust"],skills:[],threshold:"25% or more",filters:{...defaults}}` still validate with `customLanguages: []`, `customPlaces: []`, `region: "Worldwide"`, `sourceFacet: "All sources"`; a custom language `Gleam` with alias `gleamlang` and repo `gleam-lang/gleam` validates; `<script>` name, invalid repo `bad/repo;DROP`, 26 custom entries, and colliding `Rust` name are rejected; region "Europe" and sourceFacet "Remote boards" validate; `regionOf("Germany") === "Europe"`.
- [ ] **Step 2: Run `node --test tests/preferences.mjs`; expect FAIL.**
- [ ] **Step 3: Implement `src/lib/preferences.ts`** keeping existing `defaults`, `levels`, `industries`, `periods`, `thresholds`, `mergePreferences` and `hasPreferences`; apply `inspectInput` + `sanitizeText` to every custom string; cap arrays at 25; deduplicate.
- [ ] **Step 4: Run `node --test tests/preferences.mjs`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 4: Region/source filtering, supplemental rows and HN-only competition

**Files:**
- Modify: `src/lib/radar.ts`
- Test: `src/tests/radar.mjs`

**Interfaces:**
- Consumes: `countries`, `regions`, `sourceFacets`, `regionOf`, `CustomLanguage` (Task 3), `catalogue`, `matchAliases` (Task 2).
- Produces: `Job` gains `source?: string`, `company?: string`; `Snapshot` gains `sources?: {name:string; family:string; ok:boolean; count:number; error?:string}[]`; `sourceFamily(source?: string): "Community" | "Remote boards" | "Company boards"`; `supplementRows(data: Snapshot, f: Filters, entries: {name:string; aliases:string[]}[]): Row[]`; `mergeRows(data: Snapshot, f: Filters, entries: {name:string; aliases:string[]}[]): Row[]`; `rank` accepts `region` and `sourceFacet`, text-matches `jobs[].title` for custom places and unclassified ISO countries, and computes competition from HN jobs only; `brief` only selects measured rows with a score.

- [ ] **Step 1: Add failing tests** to `src/tests/radar.mjs`: `rank` with a `Japan` job whose title mentions Japan matches via text when country is `Japan`; `rank` with `sourceFacet: "Remote boards"` excludes HN jobs; `rank` with `region: "Europe"` matches a Germany job when country is `Worldwide`; competition denominator uses HN jobs only when remote-board jobs are added; `brief(rows, known)` never selects an unmeasured supplemental row; `mergeRows` returns supplemental rows only for entries with matched posts and they have `score: null`, `stars: []`, `stage: "Unmeasured"`.
- [ ] **Step 2: Run `node --test tests/radar.mjs`; expect FAIL.**
- [ ] **Step 3: Implement `src/lib/radar.ts` changes.** Keep `tech`, `matchTech`, `recommend`, `problems` and `dateAt` intact; add HN-only `hnJobs` for `demandShare`; mark supplemental rows clearly; make `brief` filter `rows.filter(r => r.score !== null)` before `recommend`.
- [ ] **Step 4: Run `node --test tests/radar.mjs`; expect PASS (all existing + new tests).**
- [ ] **Step 5: Verify working files.**

### Task 5: Multi-source adapters and region routing

**Files:**
- Create: `src/lib/sources.ts`, `src/tests/sources.mjs`
- Test fixtures: `src/tests/fixtures/sources/*.json` (small saved response shapes)

**Interfaces:**
- Consumes: `matchAliases` (Task 2), `classify`/`markets` from `src/lib/collect.ts` (export `classify`), `sourceFamily` (Task 4).
- Produces: `SourceAdapter` `{name, family, url, parse(payload: unknown, dayIndex: (d: string) => number): Job[]}`; `sourceAdapters: Record<string, SourceAdapter>` for `hn`, `smartrecruiters-alten`, `smartrecruiters-devoteam`, `remotive`, `remoteok`, `arbeitnow`, `greenhouse`; `regionSources: Record<string, string[]>` ranked adapter names per region; `fetchAdapterJobs(name: string, dayIndex: (d: string) => number): Promise<{jobs: Job[]; ok: boolean; error?: string}>` using allowlisted `https`, `redirect: "error"`, 20s timeout, 5MB cap; `jobSearchLinks(language: string, region: string): {label: string; url: string}[]` returning safe encoded external search URLs only.

- [ ] **Step 1: Write fixture-based failing tests** in `src/tests/sources.mjs`: each adapter parses representative saved payloads into `Job[]` with `source`, `title`, `skills`, `country`, `day`, `url`; RemoteOK skips its legal notice; Arbeitnow uses `data` and ignores HTML descriptions; invalid/non-https URLs are dropped; `regionSources["MENA / North Africa"]` starts with SmartRecruiters; `jobSearchLinks("<script>", "Europe")` returns no raw `<script>` in URLs.
- [ ] **Step 2: Run `node --test tests/sources.mjs`; expect FAIL.**
- [ ] **Step 3: Implement `src/lib/sources.ts`** with strict static URLs, size/time caps, HTML stripping, `https` URL validation, bounded per-adapter postings (1,000) and safe link construction.
- [ ] **Step 4: Run `node --test tests/sources.mjs`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 6: Collector integration and snapshot refresh

**Files:**
- Modify: `src/lib/collect.ts`, `src/scripts/snapshot.ts`
- Data: `src/lib/snapshot.json` (refreshed), backup in `/tmp/opencode/`
- Test: `src/tests/sources.mjs`

**Interfaces:**
- Consumes: `sourceAdapters`, `fetchAdapterJobs` (Task 5), `catalogue` (Task 2), `countries`, `regionOf` (Task 3).
- Produces: `collect()` returning `Snapshot` with `sources` report, `source`-tagged jobs, ISO-expanded `markets` classifier, and preserved 795-day measured `stars`; `runSnapshot()` CLI entry in `src/scripts/snapshot.ts`.

- [ ] **Step 1: Add a failing test** to `src/tests/sources.mjs` for `buildSnapshotReport(results)` producing `{name, family, ok, count}` and `dedupeJobs(jobs)` removing duplicate URLs while keeping the earliest/non-HN provenance deterministically.
- [ ] **Step 2: Run `node --test tests/sources.mjs`; expect FAIL.**
- [ ] **Step 3: Implement collector integration**: export `markets` and `classify` from `src/lib/collect.ts`; expand `markets` with ISO country/city aliases; tag existing HN and SmartRecruiters jobs with `source`; call `fetchAdapterJobs` for the new adapters in one global pass, degrade gracefully on failure, dedupe by normalized URL, attach `sources` report; export `buildSnapshotReport` and `dedupeJobs` for unit tests.
- [ ] **Step 4: Run `node --test tests/*.mjs`; expect PASS.**
- [ ] **Step 5: Back up `src/lib/snapshot.json` to `/tmp/opencode/` and run the live snapshot script** (`npm run snapshot` or equivalent from `src/scripts/snapshot.ts`), verifying 795-day `stars` for all 22 measured names, non-empty `sources` report, and source-tagged jobs.
- [ ] **Step 6: Verify working files.**

### Task 7: Server-boundary input validation

- Validate tracking links and search terms in the tracking, news, Dev.to and GitHub routes. Reject unsafe inputs with HTTP 400.
- Run `node --test tests/*.mjs` and verify working files.

### Task 8: Live methodology and resilient evidence UI

**Files:**
- Modify: `src/components/radar/Elements.tsx`, `src/components/radar/Rankings.tsx`, `src/components/radar/Decisions.tsx`, `src/components/radar/Workspace.tsx`

**Interfaces:**
- Consumes: `rank`, `mergeRows`, `sourceFamily` (Task 4), `Snapshot.sources` (Task 6), `catalogueByName` (Task 2).
- Produces: `Method({data, rows, f})` computing live window, market, per-source counts, HN-only competition note, and lifecycle thresholds; `Logo` renders `/tech/<slug>.svg` only for `tech` keys and a monogram for all others; `Details` and `Compare` work for any row name, show a source breakdown and never read `tech[r.name]` unguarded.

- [ ] **Step 1: Write failing test (static check)** in `src/tests/ui-contract.mjs`: read `src/components/radar/Elements.tsx` and assert `Method` accepts `data`, `rows` and `f` and no longer contains the hardcoded Moroccan-board sentence; assert `Rankings.tsx` and `Decisions.tsx` guard `tech[...]` access.
- [ ] **Step 2: Run `node --test tests/ui-contract.mjs`; expect FAIL.**
- [ ] **Step 3: Implement dynamic `Method`, `Logo` monogram fallback, guarded `Details`/`Compare` with source breakdown, and pass current `data`, `rows`, `f` from `Workspace`.**
- [ ] **Step 4: Run `node --test tests/*.mjs`, `npx tsc --noEmit`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 9: Custom entry, language lookup and injection-alert UI

**Files:**
- Modify: `src/components/radar/PreferencesProvider.tsx`, `src/components/radar/Workspace.tsx`, `src/components/radar/Decisions.tsx`
- Create: `src/components/radar/AddEntryDialog.tsx`

**Interfaces:**
- Consumes: `inspectInput` (Task 1), `validatePreferences` (Task 3), `sourceAdapters`/`jobSearchLinks` (Task 5), `catalogueByName` (Task 2).
- Produces: `AddEntryDialog` with live `role="alert"` injection warnings, name/aliases/repo or place fields, and add/remove actions; `usePreferences().update` supports `customLanguages` and `customPlaces`; local validation shows a dedicated `role="alert"` on `unsafe_input`; Radar/Best Career show "Your added languages"; Radar/Compare have a typed-language lookup with category, description, illustration, matched jobs, "Compare this language" and region-aware job-search links.

- [ ] **Step 1: Write failing test (static check)** in `src/tests/ui-contract.mjs`: `PreferencesProvider.tsx` validates local preferences and renders a `role="alert"` for `unsafe_input`; `AddEntryDialog.tsx` calls `inspectInput`; `Workspace.tsx` renders region and sourceFacet selectors.
- [ ] **Step 2: Run `node --test tests/ui-contract.mjs`; expect FAIL.**
- [ ] **Step 3: Implement the dialog, preference import/sync alert, region/source facet selectors, "Your added languages" panel and typed-language lookup.**
- [ ] **Step 4: Run `node --test tests/*.mjs`, `npx tsc --noEmit`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 10: Best Career data, indicators and API

**Files:**
- Create: `src/data/career-guide.json`, `src/lib/career-context.ts`, `src/app/api/career-context/route.ts`, `src/tests/career-context.mjs`

**Interfaces:**
- Consumes: `inspectInput`, `sanitizeText` (Task 1), `countries`, `regionOf` (Task 3).
- Produces: `CareerGuideEntry` `{region, country?, asOf, rules: {text, sources: {label,url}[]}, plans: {...}, risks: {...}, fallbackIndicators: {...}}`; `getCareerContext(country: string, region: string): Promise<CareerContext>` fetching World Bank and WHO GHO from allowlisted hosts with cache + dated fallback; `GET /api/career-context?country=&region=` returning context with 400 on unsafe input.

- [ ] **Step 1: Write fixture-based failing tests** in `src/tests/career-context.mjs`: a known country/region returns dated rules, plans, risks and indicator objects with `year`, `source` and `asOf`; blocked World Bank/WHO fetches fall back to dated `career-guide.json` values without errors; unknown country returns an honest "no verified guide for this market yet" context; unsafe query returns `null`/400.
- [ ] **Step 2: Run `node --test tests/career-context.mjs`; expect FAIL.**
- [ ] **Step 3: Create `career-guide.json`** with clearly dated, cited entries for the 8 regions and key countries (starting with Morocco, US, UK, Germany, France, Canada, India), covering work/visa rules, economic/industrial plans, and consequences/risks (conflict, health, climate, labor concentration) with `asOf` and source links; never real-time claims. Implement `career-context.ts` and the API route with allowlisted hosts, short timeout, in-memory cache and graceful fallback.
- [ ] **Step 4: Run `node --test tests/*.mjs`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 11: Best Career UI, navigation rename and visual redesign

**Files:**
- Modify: `src/components/Navbar.tsx`, `src/components/radar/Decisions.tsx`, `src/components/ui/PageHeading.tsx`, `src/components/radar/Brief.tsx`, `src/app/globals.css`, `src/app/radar.css`
- Create: `src/public/art/*.webp` (new illustrated set), `/tmp/opencode/paint.py` updates

**Interfaces:**
- Consumes: `getCareerContext` via `/api/career-context` (Task 10), `jobSearchLinks` (Task 5), `mergeRows` (Task 4), `catalogueByName` (Task 2).
- Produces: Nav label `Best Career` on `/careers` (Radar and Dashboard still adjacent); Best Career view with region/country + typed-language selection, four evidence panels (rules & plans, live indicators, consequences & risks, regional jobs) and a plain-language trade-off synthesis with citations; redesigned Radar structure with illustrated brief + regional lens, two-column signal/decision area, source provenance, and a refreshed dual-lighting WebP artwork set.

- [ ] **Step 1: Write failing test (static check)** in `src/tests/ui-contract.mjs`: `Navbar.tsx` includes `Best Career` adjacent to Radar/Dashboard order and no `Careers` label; `radar.css` contains the exact original tokens and no serif font; `Decisions.tsx` renders the four Best Career panels and cites `asOf`.
- [ ] **Step 2: Run `node --test tests/ui-contract.mjs`; expect FAIL.**
- [ ] **Step 3: Implement the redesign and Best Career UI** using the exact tokens, Inter, system theme, reduced-motion fades and original local WebP illustrations (sunrise in light, moonlight in dark).
- [ ] **Step 4: Run `node --test tests/*.mjs`, `npm run lint`, `npx tsc --noEmit`, `npm run build`; expect PASS.**
- [ ] **Step 5: Verify working files.**

### Task 12: Full verification

- [ ] **Step 1: Run `node --test tests/*.mjs`, `npm run lint`, `npx tsc --noEmit`, `npm run build`; expect all PASS.**
- [ ] **Step 2: Start production preview and browser-audit desktop (1360px) and mobile (390px) in both system light and dark** across all routes: Dashboard beside Radar, live methodology changes with country/region, typed-language lookup and compare, injection alerts, source facets and breakdowns, Best Career panels, all illustrations load, no overflow, no low-contrast text, no console errors.
- [ ] **Step 3: Exercise flows** in the browser: add/remove custom language and place, injection payload rejection, save to watchlist, filter by region/source, compare, Best Career region switch.
- [ ] **Step 5: Record external blockers** (Supabase Session pooler string, dependency advisories) separately from completed work.
