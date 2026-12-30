# TechPulse: open career decision platform

**Supersedes** `2026-12-30-open-catalogue-and-input-safety-design.md`. That document's approved decisions (Option A country text matching, open catalogue, multi-source jobs, field-specific input-injection alerts) are carried forward unchanged; this document adds the live methodology, typed-language lookup, region-aware sourcing, visual redesign, and "Best Career".

## Intent

TechPulse helps someone decide what to learn, where to work, and whether a path is realistic. Today its catalogue is 22 measured technologies and 7 classified countries, hiring evidence leans on Hacker News, the methodology panel is static prose, and Careers ranks skills by job demand alone. The user wants an open-ended, region-aware decision platform that keeps the original visual identity while weighing country rules, economic plans and real-world consequences alongside opportunities.

## Goals

1. **Open catalogue:** broad built-in language and ISO country lists, plus validated user-added languages and places (including future ones) with honest evidence.
2. **Typed-language lookup and comparison:** enter any language, see its information and illustration, compare it, and search job opportunities for it.
3. **Multi-source, region-aware jobs:** collect from public job platforms beyond HN, selecting and presenting sources by region; show provenance everywhere.
4. **Live methodology:** the "How we read the data" panel reflects the selected country/region, period, filters, sources and counts instead of fixed text.
5. **Redesign:** new structure and original local illustrations with the exact existing colours, self-hosted Inter, system `prefers-color-scheme`, and Radar/Dashboard side by side.
6. **Best Career:** replace demand-only Careers with a decision view weighing country rules, economic plans, live macro/health indicators, consequences/risks, and regional job evidence.
7. **Input safety:** visible injection alerts and server-side rejection across preferences, lookup, Explore APIs.

## Non-goals and anti-goals

- No invented star histories, job counts, legal advice, or real-time war/conflict claims.
- No new external paid services, LLM features, or changes to the 45/35/20 score formula or 795-day measured GitHub histories.
- Preserve browser preferences and the existing font.
- No echoing raw malicious payloads in alerts or server errors.

## Constraints and verified facts

- `src/lib/snapshot.json` holds GitHub star series for the 22 `tech` keys, `jobs` (with `title` header text and `skills`), `supply` (no text), and `issues`. `supply` comes only from HN, so competition stays an HN-calibrated proxy.
- Public HTTPS APIs reachable from this environment: HN Algolia, ClickHouse Play (`play.clickhouse.com`), SmartRecruiters, Remotive, RemoteOK, Arbeitnow, Greenhouse boards, World Bank (`api.worldbank.org`), WHO GHO (`ghoapi.azureedge.net`). No keys required for these.
- **Refresh decision:** Run one full `collect()` and replace `src/lib/snapshot.json`, preserving the 795-day measured `stars`, `supply` and `issues`, backfilling `source: "hn"` / `"smartrecruiters"` on existing jobs and appending the newly collected postings with provenance. Keep a backup of the prior snapshot outside the app for comparison. `src/lib/history.ts` prefers a newer DB snapshot, but Supabase is unreachable here, so the file remains authoritative until live DB connection is configured.
- Country rules, economic plans and conflict/disease context have no single free authoritative feed. Option A (confirmed by user): a **clearly dated, cited guide** in `src/data/career-guide.json` that the user can extend, enriched with live World Bank/WHO indicators where available.
- Current-opening job feeds have no historical daily series; their posts land on the latest snapshot day, so replay/older periods stay HN-backed.
- `validatePreferences` is the shared boundary for browser storage; old stored preferences must remain valid.
- `Logo` must only map allowlisted measured names to `/tech/<slug>.svg`; no untrusted text in image paths or `RegExp` source.

## Approaches considered

1. **Open catalogue + personal additions (approved).** Broad built-ins, validated custom entries, text-matched evidence, labelled unmeasured state. Covers existing and future languages without fabricating data.
2. **Catalogue expansion only (rejected).** Still no way to add a new language.
3. **Free-form search only (rejected).** Leaves Radar rankings and skills fixed.
4. **Demand-only Careers (replaced).** Ignored country rules, economic plans and consequences; replaced by the Best Career model below.

## Phase 1 — Open catalogue, multi-source jobs and input safety

### 1.1 Catalogue and matching (`src/lib/radar.ts`, `src/lib/catalogue.ts`)

- Keep `tech` unchanged for the 22 measured technologies (same order, repos, regexes, ideas, scores).
- Add a curated `catalogue` of ~100 additional languages and closely related skills: name, category, short description, illustration scene, word aliases and a project idea, with `repo: null` (no star series). Aliases are escaped literal strings compiled into bounded word-boundary regexes; short ambiguous names use stricter boundaries.
- `matchAliases(text, aliases)` matches catalogue/custom languages; `matchTech` remains for measured entries.
- `supplementRows(data, filters, entries)`: match `data.jobs[].title` in the selected period, level, industry, country/place and source facet, deduplicate by URL, and build rows with `stars: []`, `growth: null`, `seekers: 0`, `stage: "Unmeasured"`, `score: null`, `demandLabel: "—"`, `competitionLabel: "—"`. Emit only rows with ≥1 matched post.
- Always list custom entries in a "Your added languages" panel (Radar and Best Career) with save, compare and remove actions, including zero-hit entries. An optional `customLanguages[].repo` is strictly a safe linkable reference (`https://github.com/<repo>`) and a note for future shared collection — custom rows stay unmeasured with no star lookup endpoint.
- `brief()` picks only from measured rows with a score: `recommend(rows.filter(r => r.score !== null), known)`.
- Make `Details`, `Compare`, `Logo` and `Careers` independent of `tech[r.name]` so unmeasured selections never crash.

### 1.2 Countries, regions and custom entries (`src/lib/preferences.ts`)

- `countries`: `["Worldwide", ...ISO 3166-1 English country names, "Other"]`. "Other" = snapshot posts not classified into a measured market.
- Add optional `region` and `sourceFacet` to filters (default "Worldwide" / "All sources" for backward compatibility): regions are Worldwide, North America, Europe, MENA / North Africa, Sub-Saharan Africa, South Asia, East Asia, Latin America, Oceania; source facets are All sources, Community, Remote boards, Company boards. `filters.country` remains the persisted evidence filter; a non-Worldwide country derives its region for source ranking and job-board links. When the user picks a region directly, country resets to Worldwide and evidence filters by the region derived from each posting's classified country; custom places still text-match titles.
- Extend `Preferences` with optional `customLanguages` (max 25 `{name, aliases?, repo?}`, name 1–40 chars of Unicode letters/digits/space/`+ # . - _`, ≤5 aliases, optional `repo` matching `^[A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100}$`, no collisions with built-ins) and `customPlaces` (max 25 safe place names). Defaults `[]` keep old preferences valid.
- **Option A (confirmed):** For unclassified ISO countries and custom places, text-match `jobs[].title` at display time for both measured and supplemental rows, labelled "matched in posting text, not classified". Classified markets use `p.country` first.
- `saved` and `skills` accept measured, catalogue or custom names.

### 1.3 Multi-source, region-aware collection (`src/lib/collect.ts`, `src/lib/sources.ts`)

Add `source` and optional `company` to `Job`, plus `sources` metadata on `Snapshot` (adapters succeeded/failed, collection date, per-source counts). Static, key-free, allowlisted `https` adapters with `redirect: "error"`, timeouts, size caps, HTML stripping, URL validation and dedupe by normalized URL:

- **Hacker News Algolia** — historical hiring and job-seeker supply; daily history and competition calibration.
- **SmartRecruiters** — ALTEN, Devoteam and a small static company list; structured country codes and release dates.
- **Remotive**, **RemoteOK**, **Arbeitnow** (`data` array; title/tags only, never HTML descriptions) — remote/European openings.
- **Greenhouse company boards** — small static allowlist (Stripe, Datadog, Cloudflare, Vercel, Figma, Airtable, Coinbase, etc.).

Region routing: each region has a ranked source list (e.g. MENA → SmartRecruiters + remote boards + HN; Europe → Arbeitnow + remote boards + Greenhouse/SmartRecruiters + HN; North America → Greenhouse + remote boards + HN; other regions → remote boards + HN + regional public boards where available). Collection is **one global pass** over the union of allowlisted adapters with a single `dayIndex`, tagging each job with `source`, `company`, `country` and derived `region`; region rankings determine display-time source emphasis, methodology counts and "Search jobs" links rather than duplicate adapter calls. One failing adapter is recorded and skipped; fail only if no hiring source succeeds. Cap per-source postings (e.g. 1,000). Expand the static ISO `markets` classifier with country/city aliases; unmatched remains "Other". Keep ClickHouse repo names a static escaped allowlist. `Snapshot.sources` records the collection date and per-source succeeded/failed counts.

**Ranking and comparison with multiple sources:** `rank()` keeps the 45/35/20 formula. Job demand (45%) counts all listed sources; competition (20% inverse) stays calibrated against **HN hiring posts only** vs HN job-seeker supply (`demandShare = HN matching posts / HN filtered posts`), so remote-board volume cannot distort the proxy. Adding sources changes score values transparently; the live methodology states each term's basis. `Details` and `Compare` show a source breakdown (e.g. `3 HN · 5 remote boards · 2 company boards`) and a source filter, so higher counts are not mistaken for HN consensus.

### 1.4 Input-injection guard (`src/lib/input-safety.ts`)

Shared synchronous `inspectInput(value, field)` with field-specific rules:

- **Names/aliases/places:** flag HTML/script/attributes, SQL/shell/JS fragments, control chars and prompt-style instructions; allow `+ # . - _` and Unicode letters/digits/space.
- **Search terms/titles:** allow ordinary punctuation and apostrophes; block script/SQL/shell/instruction payloads and control chars.
- **URLs:** `http(s)` only; never `javascript:` or `data:`.

Client inputs show a live `role="alert"` warning and block submission. Server boundaries independently reject with 400 `{error:"unsafe_input"}`: `/api/track` (also bounds lengths and requires `http(s)` URLs), `/api/news?q=`, `/api/devto?tag=`, `/api/github?query=` (GitHub `topic:` only when allowlisted language or `^[a-z0-9][a-z0-9._-]{0,38}$`). No `innerHTML`, `eval`, user-derived `RegExp`, or SQL concatenation anywhere.

## Phase 2 — Live methodology, typed-language lookup and redesign

### 2.1 Live methodology (`src/components/radar/Elements.tsx`)

Replace static `<Method/>` prose with `Method({data, rows, filters, sources})` computed from the current view:

- Date window and market (country/region, "text match in posting titles" when not a classified market, level, industry, source facet).
- Live source breakdown: which adapters contributed posts in this window and how many, noting that current-opening feeds cover only the latest snapshot day and older periods are HN-backed; snapshot collection date from `data.sources`.
- Live formula explanation: 45% job demand (count from listed sources), 35% GitHub momentum (measured reference repos, global, with baseline window), 20% inverse competition (HN job-seeker share vs hiring share, labelled estimate, dash with <10 seekers). Unmeasured catalogue/custom rows have no stars and no score.
- Lifecycle thresholds unchanged. No hardcoded "up to 100 recent Moroccan job titles" wording.

### 2.2 Typed-language lookup, pictures and job search

- Add a language lookup input on Radar and Compare: type any name (validated), then see its category, short description, illustration/logo, matched snapshot job posts, and a "Compare this language" action that loads it into Compare with two others.
- Built-in catalogue entries carry curated descriptions, categories and local illustration scenes; measured 22 keep their SVG logos. Custom entries show "Your added language · no curated description yet", a category monogram and a calm shared illustration, plus "Add to your languages" / "Remove".
- A "Search jobs for <name>" strip builds safe, encoded links to the region's ranked job platforms (e.g. Remotive `?search=`, RemoteOK, Arbeitnow, Greenhouse/SmartRecruiters where relevant), never executing a server-side fetch of user-supplied URLs.

### 2.3 Redesign with the same colours

- Keep exact light/dark tokens, self-hosted Inter, system theme, Radar and Dashboard adjacent, all routes and keyboard access.
- New page structure: a calm illustrated "brief + regional lens" band, a two-column signal/decision area, clearer source provenance, and illustrated section dividers. Refresh the local WebP artwork set (dual sunrise/moonlight palettes) for the brief, regions, comparison, Best Career and Ideas; keep stable fallbacks and reduced-motion fades.
- Structure references from 21st.dev (adapt layout/behavior only, not their palettes): [Evidence dashboards](https://21st.dev/community/sites?site=evidence.dev&section=06-section), [Hex data apps](https://21st.dev/community/sites?site=hex.tech&section=06-section), [Fathom analytics](https://21st.dev/community/sites?site=usefathom.com&section=03-section), [Hygraph hero](https://21st.dev/community/sites?site=hygraph.com&section=01-section), [Directus hero](https://21st.dev/community/sites?site=directus.com&section=02-section). Saved taste references (Hex's warm paper/ink, shadcn/ui's restraint, Laravel's editorial calm) inform the tone.

## Phase 3 — Best Career (replacing demand-only Careers)

- Rename the nav item `Careers` → `Best Career` and the page heading; keep `/careers` route so existing links work.
- Add region + typed-language selection. The view is **not** ranked by most-searched or demanded jobs. It presents four evidence panels plus an honest synthesis:
  1. **Country rules & plans** — dated, cited entries from `src/data/career-guide.json`: work/visa rules summary, national economic/industrial plans, public investment priorities, with `asOf` date and source links; explicitly "guidance, not legal advice".
  2. **Live macro & health indicators** — server-side cached fetch from World Bank and WHO GHO (allowlisted hosts, timeout, graceful fallback to dated values in the guide): GDP growth, unemployment/inflation where available, internet access, life expectancy and disease-burden indicators, each labelled with year and source.
  3. **Consequences & risks** — dated, cited context in the guide: conflict/instability, public-health emergencies, climate/disaster exposure, labor-market concentration and role-level pressures. Labelled "context snapshot as of <date>", never presented as real-time conflict tracking.
  4. **Regional job opportunities** — real matched postings for the selected language in the selected region/country, with source labels and safe job-board search links.
  5. **Synthesis** — plain-language trade-offs (opportunity vs rules vs stability vs health context), citing the specific facts that drove them; no invented precision score.
- Add `src/app/api/career-context/route.ts` serving cached indicators + the matching guide entry, with input validation and no user-supplied URLs.

## Verification

- Extend `src/tests/radar.mjs`; add `src/tests/input-safety.mjs`, `src/tests/sources.mjs` and `src/tests/career-context.mjs` using saved response fixtures (no live network in tests): custom names/aliases, supplemental evidence, ISO/custom country matching, injection payloads across auth/preferences/track/lookup, source normalization/routing/dedupe, guide/indicator fallback.
- Run `node --test tests/*.mjs`, `npm run lint`, `npx tsc --noEmit`, `npm run build`.
- Refresh the snapshot once from live public job sources keeping 795-day star histories; verify source counts, dedupe and provenance.
- Browser-check desktop and mobile in system light and dark across all routes: live methodology changes with country, typed-language lookup and compare, injection alerts, source facets and breakdowns, Best Career panels, artwork loading, overflow, contrast and keyboard access.

## Left to the builder

Exact catalogue entries and guide citations, wording of empty states, component boundaries for the shared lookup/add-entry dialog, CSS class names consistent with `src/app/radar.css`, and the exact painted compositions of new WebP illustrations.
