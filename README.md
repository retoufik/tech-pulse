# TechPulse

Discover what's growing. Understand what's needed. Build what's next.

TechPulse is a neutral editorial technology decision dashboard. Opportunity Radar (`/`) ranks technologies by measured GitHub star growth and hiring mentions, alongside Compare, Careers, Ideas, Watchlist, Dashboard, Explore, World Map and Charts.

## 🆕 What's New

### Interactive Learning Quiz
- Predict which technology has more job opportunities
- Compare GitHub popularity and growth
- Get instant feedback explaining the numbers
- Earn a score and receive a practical coding project
- Replay with different questions

### Orange Branding
- Fixed `#FA5C20` orange as the permanent brand color
- Removed the palette picker (light/dark/system modes still supported)
- Distinct colors for different purposes:
  - 🟠 **Orange** — branding, buttons and navigation
  - 🔵 **Blue** — hiring demand and progress bars
  - 🟣 **Purple** — opportunity scores
  - 🟢 **Green** — positive growth and correct answers
  - 🔴 **Red** — declines and incorrect answers

### Account System Removed
- Sign in, sign up and create account pages removed
- Authentication APIs and OAuth providers removed
- Account database schemas and migrations removed
- Watchlists, filters and preferences now work through browser storage
- Existing database records preserved (retired credentials in private backup)

### Dashboard Enhancements
- Compact, icon-free statistics in a single row
- Cleaner typography and spacing
- Orange-underlined navigation tabs
- Better-aligned feed cards with subtle hover effects
- Improved mobile layout with less scrolling

### Search & Filtering Improvements
- Instant suggestions and keyboard navigation
- Search by technology, job title, company or skill
- Recognizes aliases such as `ts`, `py` and `k8s`
- Supports combined searches like `senior python`
- Unified filters for country, region, experience, industry, source and time
- Live result counts before applying filters
- Removable filters and one-click reset
- Ranking views for hiring demand, rising stars, low competition and saved technologies

### Code Architecture
- Centralized market data processing
- Shared filtering rules across rankings and comparison charts
- Separate search, filtering and presentation components
- Removed obsolete CSS and conflicting layout rules
- All 60+ automated tests pass with TypeScript and lint checks

## Stack

- **Next.js 16** (App Router)
- **PostgreSQL** (Supabase) + **Drizzle ORM**
- **Recharts** for data visualization
- **react-simple-maps** for the world map
- **Tailwind CSS** + shared neutral editorial token system

## Features

| Page | Description |
|------|-------------|
| `/` | Opportunity Radar — growth, hiring demand and opportunity scores |
| `/compare`, `/careers`, `/ideas`, `/watchlist` | Decision views built on the Radar snapshot |
| `/dashboard` | Live feed — GitHub trending repos, Dev.to articles, tech news |
| `/explore` | Topic search + learning resources and repos |
| `/map` | World map with regional interest scores |
| `/charts` | Bar, donut, and line charts for language trends |

## Data Sources

- **GitHub API** — trending repos (big-company orgs excluded)
- **Dev.to API** — developer articles and learning content
- **NewsAPI** — tech news headlines
- **Google Trends** (via SerpAPI) — regional interest data

## Setup

```bash
# Install from the npm lockfile. react-simple-maps declares older React peers.
npm ci --legacy-peer-deps --ignore-scripts

# Preserve existing credentials. Edit .env.local before migrating.
test -f .env.local || cp .env.example .env.local

# Only for a new local PostgreSQL database: createdb techpulse
npm run db:migrate
npm run dev
```

Both Next.js and Drizzle read `.env.local`. Set `DATABASE_URL` to the PostgreSQL connection string supplied by **Supabase → Connect**. On IPv4-only networks choose **Session pooler** (port 5432). Use the exact project-specific username and host shown there. URL-encode reserved characters in the password and use TLS. See [Supabase connection options](https://supabase.com/docs/guides/database/connecting-to-postgres). Keep credentials server-side.

`db:migrate` applies the checked-in migrations. If tables already exist from a schema push, reconcile the migration history before running it.

### Environment Variables

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/techpulse
GITHUB_TOKEN=your_github_personal_access_token   # optional but avoids rate limits
NEWSAPI_KEY=your_newsapi_key                       # newsapi.org free tier works
SERPAPI_KEY=your_serpapi_key                       # optional, uses mock data if missing
```

The app works without API keys — GitHub public API has rate limits but works unauthenticated, Dev.to is open, and mock fallbacks exist for News and Trends.

### Browser Preferences

Watchlists, skills, custom languages, places, alert settings and market filters are stored in this browser under `techpulse-radar-v1`. Clearing site data removes them. If storage is unavailable, changes last until the page reloads.

## Try and update the Radar quiz

Open the homepage and choose **Take the quiz**. Each game draws up to three comparisons from the current Radar view. Hiring counts follow your filters. GitHub metrics are global. Ties and missing growth baselines are skipped. The first round's winner supplies the project. Scores last only for the current game.

- Edit prompts, explanations and metric selection in `lib/challenge.ts`.
- Edit the fourth field of each technology in `lib/radar.ts` to change projects.
- Edit the dialog and styling in `components/radar/Challenge.tsx` and `Challenge.module.css`.
- Run `node --test tests/*.mjs` with Node 26 and preview with `npm run dev`. For a production update, stop the old server, run `npm run build`, then restart with `npm run start`.

To refresh the bundled data manually, back up `lib/snapshot.json` first, then run `node scripts/snapshot.ts` from this directory with Node 26. This contacts external sources and replaces the file. Check the printed dates, job counts and source report before rebuilding. The script's built-in backup is created only once. A database snapshot of the same or later date takes precedence when DATABASE_URL and CRON_SECRET are configured. The Vercel cron in `vercel.json` targets the database collector daily at 05:30 UTC.

## Available Scripts

```bash
dev          # Start development server
build        # Build for production
start        # Run production server
lint         # Run ESLint
db:generate  # Generate Drizzle migrations
db:migrate   # Apply migrations
db:push      # Push schema to database
db:studio    # Open Drizzle Studio
```

## Contributing

We love contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for:

- How to propose changes and new features
- Development workflow and branch naming conventions
- Code style and linting standards
- How to run and write tests
- Pull request process and review guidelines

If you're adding new features, please also update the README to reflect user-facing changes.

## License

MIT License. See [LICENSE](LICENSE) for details.