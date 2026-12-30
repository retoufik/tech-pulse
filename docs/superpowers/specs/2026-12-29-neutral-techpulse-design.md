# TechPulse Neutral Editorial Design

## Intent
Replace the duplicated dashboard and radar visual languages with one restrained editorial system across every route. Remove fake account/profile affordances and ensure local preferences are accurately labeled.

## Goals
- Consistent warm-neutral navigation and page shells.
- Charcoal type, neutral borders, restrained orange for active or primary states.
- Remove decorative gradients, orbit diagrams, profile avatars and oversized hero treatments.
- Apply the same page shell to Dashboard, Explore, Map, Charts, Radar, Compare, Careers, Ideas and Watchlist.
- Remove sign-in/account appearance; no sign-up, account or server session will be implied.

## Non-goals
- No authentication implementation.
- No server-backed personalization.
- No changes to existing API behavior or opportunity calculations.

## Design decisions
- Header: fixed compact height, brand left, short navigation center/right, Bell and Watchlist only for utility actions.
- Main: clean 1240px column with 24–36px spacing.
- Cards: 12px radius, 1px neutral border, minimal shadow.
- Type: existing Inter self-hosted face, clear heading hierarchy, no giant decorative numerals.
- Orange: active link underline, primary buttons and key score bars only.
- Local state: label “Saved on this device” in the Watchlist and settings popover content.

## Approaches
1. Replace radar.css and restyle every legacy page individually. Rejected: creates broader visual drift.
2. One shared CSS system plus narrow page overrides. **Selected**: preserves existing components and makes every route coherent.
