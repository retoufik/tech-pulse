# TechPulse: illustrated morning brief

## Purpose

Help someone decide what to learn or build, then make the first step small enough to try today. A developer who knows React should be able to see why TypeScript is relevant, find the posts behind that suggestion and try it in an existing project. A founder can start with a recurring complaint and read the original issue before deciding whether to pursue it.

## Direction

The user chose the illustrated morning brief. It explains one finding before asking the reader to interpret a chart. The chart and rankings follow immediately below.

**Visual contract (corrected after review):** Keep the existing neutral editorial colour tokens — warm paper `#f6f6f3`, white cards `#ffffff`, charcoal ink `#202224`, restrained orange `#df5b24` / `#a53c12`, and the system dark equivalents (`#1b1c1d`, `#242628`, `#f0f0ec`, `#f08a55`). Refine them gently with warmer framing and original local illustrations, never replace them with a new palette. Keep the self-hosted Inter typeface everywhere. Follow `prefers-color-scheme` automatically; do not add a manual theme switch that overrides the system. Keep Radar and Dashboard side by side in the primary navigation, with all existing routes directly reachable.

## The first screen

Keep Radar at `/` and `/radar`. Header: brand left, then Radar, Dashboard, Compare, Careers, Ideas, Explore, World Map, Charts and Watchlist; Alerts on the right. On phones use a keyboard-accessible menu. Keep the existing routes.

Open with a wide illustrated scene: a coastal town in early light, a table with coffee, and a distant headland. Use the same view under moonlight when the system is in dark mode. Give the text its own quiet space on the user's paper background. Show a short heading, the snapshot date, one data-backed observation and a link to inspect the underlying posts. Include a direct route to the rankings. Keep the filters, trends chart and technology spotlight close below.

Use the existing ranking and recommendation functions. With known skills, choose the first recommendation with at least three distinct matching posts that also mention a selected skill. This is an editorial cutoff for the lead story only. Otherwise use the highest-scoring technology with hiring evidence. Reflect the selected period, filters and replay date. Explain sparse data and offer to widen the search. Avoid forecasts.

Example with React selected in the current worldwide sample: “37 posts mentioned both React and TypeScript. Try it in a project you already know.” Use the actual intersection for a named pair and describe multiple selected skills accurately.

## The rest of the app

- Keep sorting, search, comparison, metric switching, history, source links, saving and alerts. Explain growth and hiring separately. Give the reader a concrete project step in the details.
- Group the code by page and share layout, heading, controls and preference state. Keep Careers focused on familiar skills and a manageable learning project. Pair illustrated Ideas cards with issue evidence. Explain an empty Watchlist with a way to save a first technology.
- Carry the visual language into the feed, topic search, map, charts. Use original local artwork with stable fallbacks. Clearly identify illustrative data and avoid invented activity claims.
- Use brief fades, no autoplay, and respect reduced motion. Keep colors and chart keys legible in both themes.
- Preserve ranking math, data collection, and local storage semantics. No new data service, music, or dependency upgrades. Exact illustration details, responsive breakpoints and component boundaries are implementation decisions.

## Verification

Test brief selection, sparse data and personalization alongside existing tests. Check production build, lint and types. Check light/dark (system-driven) and narrow/wide screens for contrast, overflow, missing images and keyboard access. Exercise filters, details, comparing, learning suggestions, bookmarks and local persistence. Report external provider or Supabase limits separately.
