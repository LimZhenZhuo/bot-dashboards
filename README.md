# Live Dashboards - Curated Tech / Research Digest

[![Live Demo](https://img.shields.io/badge/Live%20Demo-https://limzhenzhuo.github.io/bot-dashboards/-0ea5e9?style=for-the-badge&logo=githubpages&logoColor=white)](https://limzhenzhuo.github.io/bot-dashboards/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Deployed-brightgreen?style=for-the-badge&logo=github)](https://github.com/LimZhenZhuo/bot-dashboards/actions)
[![Auto-Updated](https://img.shields.io/badge/Auto--Updated-Every%206%20Hours-orange?style=for-the-badge&logo=githubactions)](https://github.com/LimZhenZhuo/bot-dashboards/actions/workflows/update-data.yml)

**🔗 Live Site: https://limzhenzhuo.github.io/bot-dashboards/**

A modern, auto-updating dashboard for curated tech and research briefs. Built with React + Vite + Tailwind CSS, designed for GitHub Pages deployment with automated bot updates.

## Features

- **Personal Dashboard (Home)**: Your own landing view — time-based greeting, live clock, GitHub profile stats (public API, cached 1h), quick links, dashboard summary, and an "Achievements" log of things you've learned (saved in your browser). Configure it in `src/data/profile.ts`
- **Sidebar Navigation**: All views (My Dashboard, Digest, Top Skills & MCP, Skill Finder, How to VibeCoding, Analytics, Archive, Bookmarks) in a sidebar on desktop that auto-collapses to an icon rail when the mouse leaves and expands on hover; hamburger-triggered drawer on mobile
- **Daily AI Trending News**: Bot-generated summary of the day's AI news at the top of the Digest, with the article summary written on the page and the source link under each item — regenerated daily, previous summaries browsable in the Archive (every data.json commit is a snapshot)
- **AI in Different Fields**: Applied-AI news per industry (Healthcare, Finance, Education, Gaming, Science, Legal, Robotics) — one story per field with its summary on the page and a source link, sourced from per-field Dev.to tags plus keyword matching across HN, GitHub, and arXiv
- **Live Header & Quick-Stats Bar**: Auto-updated status badge, last updated timestamp, sync controls, and live counters
- **Featured Top Signal Card**: Primary breakthrough highlight with category badge, summary, "Why It Matters" callout, clickable tags, and source link
- **Instant Search & Filtering**: Real-time search, category pills (All, AI & Models, Research Papers, Open-Source & Dev, Benchmarks & Infra), tag filtering, and saveable filter presets
- **Read Tracking & Unread Filter**: Briefs you open are marked read (dimmed); an "Unread" toggle filters the digest down to what you haven't read yet, with a "Mark all read" action for inbox-style triage
- **Backup & Restore**: One-click export/import of all your personal data (bookmarks, learnings, read history, filter presets, preferences) from the My Dashboard view — move it between browsers or keep a safe copy
- **Top Skills & MCP Tab**: Most-starred GitHub MCP servers, agent skills & tooling, with kind filter pills (MCP Server / Agent Skill / Agent Tooling), search, and sorting by stars, forks, or recent updates
- **Skill Finder Tab**: Search any technology (e.g. "godot", "postgres", "figma") and get curated recommendations for the best agent skills and MCP servers, with install commands, GitHub links, and a must-install "Install these first" prerequisites section
- **How to VibeCoding Tab**: A practical guide to building with AI agents — prep checklist, copy-paste prompt templates, how to verify AI code, common pitfalls, workflow setup, plus an auto-updated "Latest Prompt Skills & Resources" section fed by the bot from GitHub
- **Plug-and-Play `data.json` Loader**: Automatically fetches `./data.json` on load with graceful fallback to built-in sample data and an inline error banner with retry
- **Keyboard Shortcuts**: Power-user navigation (/, j/k, Enter, Ctrl+K, Ctrl+E, Ctrl+Shift+E, Ctrl+R)
- **URL Deep Linking**: Shareable `?view=` and `?category=` links; PWA shortcuts land on the right tab
- **New-Brief Badges**: Briefs that arrived since your last visit are flagged with a "New" badge (and can trigger browser notifications)
- **Export**: Download data as JSON or CSV
- **GitHub Actions Bot**: Automated data updates every 6 hours
- **GitHub Pages Ready**: SPA routing with 404.html fallback

## Quick Start

## 🚀 Quick Links

| Link | Description |
|------|-------------|
| [🌐 **Live Dashboard**](https://limzhenzhuo.github.io/bot-dashboards/) | View the deployed site |
| [⚙️ **GitHub Actions**](https://github.com/LimZhenZhuo/bot-dashboards/actions) | Monitor bot runs |
| [📊 **Workflow Runs**](https://github.com/LimZhenZhuo/bot-dashboards/actions/workflows/update-data.yml) | See update history |
| [📁 **data.json**](https://github.com/LimZhenZhuo/bot-dashboards/blob/main/public/data.json) | Current data source |
| [🤖 **Bot Script**](https://github.com/LimZhenZhuo/bot-dashboards/blob/main/scripts/update-data.cjs) | Customize data sources |

---

### 1. Create a New Repository

```bash
# Use this as a template or clone and push to your own repo
git clone https://github.com/LimZhenZhuo/bot-dashboards.git
cd bot-dashboards
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure GitHub Pages

1. Go to your repository **Settings** → **Pages**
2. Set **Source** to "GitHub Actions"
3. The workflow will automatically deploy on push to main

### 4. Enable GitHub Actions

The workflow `.github/workflows/update-data.yml` will:
- Run every 6 hours (configurable via cron)
- Execute `scripts/update-data.cjs` to fetch new data
- Commit changes to `public/data.json` if updated
- Build and deploy to GitHub Pages

### 5. Customize Data Sources

Edit `scripts/update-data.cjs` to add your data sources:

```javascript
const SOURCES = {
  hackernews: 'https://hacker-news.firebaseio.com/v0/topstories.json',
  githubTrending: 'https://ghapi.huchen.dev/repositories?since=daily',
  // Add your APIs here
};
```

Then implement `transformToBriefs()` to convert raw data to the Brief format.

## Data Schema

The dashboard expects `public/data.json` with this structure:

```json
{
  "meta": {
    "version": "1.0",
    "lastUpdated": "2026-12-07T10:30:00Z",
    "source": "Auto-Updated by Bot",
    "schemaVersion": "1.0"
  },
  "stats": {
    "totalBriefs": 8,
    "researchPapers": 3,
    "openSourceReleases": 3,
    "actionableTools": 2
  },
  "featured": {
    "id": "feat-1",
    "title": "Breakthrough Title",
    "category": "AI & Models",
    "summary": "Two-sentence summary...",
    "whyItMatters": "Why this matters...",
    "tags": ["tag1", "tag2"],
    "sourceUrl": "https://example.com",
    "publishedAt": "2026-12-07T08:00:00Z"
  },
  "briefs": [
    {
      "id": "brief-1",
      "title": "Brief Title",
      "category": "AI & Models",
      "summary": "Summary text...",
      "tags": ["tag1", "tag2"],
      "sourceUrl": "https://example.com",
      "publishedAt": "2026-12-06T14:00:00Z"
    }
  ],
  "categories": [
    { "id": "all", "label": "All", "count": 8 },
    { "id": "ai-models", "label": "AI & Models", "count": 2 },
    { "id": "research-papers", "label": "Research Papers", "count": 2 },
    { "id": "open-source", "label": "Open-Source & Dev", "count": 3 },
    { "id": "benchmarks", "label": "Benchmarks & Infra", "count": 1 }
  ],
  "topTools": [
    {
      "id": "repo-123",
      "name": "owner/repo",
      "description": "Repo description",
      "url": "https://github.com/owner/repo",
      "stars": 12000,
      "forks": 900,
      "language": "TypeScript",
      "topics": ["mcp", "server"],
      "category": "MCP Server",
      "pushedAt": "2026-12-20T10:00:00Z",
      "owner": { "name": "owner", "avatarUrl": "https://..." }
    }
  ]
}
```

The `topTools.category` field holds the tool kind: `MCP Server`, `Agent Skill`, or `Agent Tooling`.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus search |
| `j` / `↓` | Next item |
| `k` / `↑` | Previous item |
| `Enter` | Open selected item |
| `Ctrl+K` | Command palette |
| `Ctrl+E` | Export JSON |
| `Ctrl+Shift+E` | Export CSV |
| `Ctrl+R` | Refresh data |
| `Shift+/` | Show help |

## URL Parameters

Views and filters can be deep-linked, e.g. for bookmarks or PWA shortcuts:

- `?view=digest` — open a specific view (`digest`, `top-tools`, `skill-finder`, `vibe-guide`, `analytics`, `archive`, `bookmarks`)
- `?category=research-papers` — open the digest pre-filtered by category

## Development

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```

## Deployment

### Automatic (Recommended)

Push to `main` branch - GitHub Actions will:
1. Run the update script
2. Commit any data changes
3. Build the site
4. Deploy to GitHub Pages

### Manual

```bash
npm run build
# Deploy the `dist` folder to your hosting provider
```

## Customization

### Theming

Edit `tailwind.config.js` to customize colors, fonts, and animations.

### Components

All components are in `src/components/`:
- `Header.tsx` - Top bar with controls (hamburger opens the mobile navigation drawer)
- `Sidebar.tsx` - View navigation: auto-collapsing icon rail on desktop, slide-in drawer on mobile
- `PersonalDashboardView.tsx` - Personal home: greeting, clock, GitHub stats, quick links, learnings log
- `DailySummaryCard.tsx` - Daily AI trending news summary with source links
- `FieldNewsSection.tsx` - AI usage news per industry field with on-page summaries
- `StatsBar.tsx` - Quick stats counters
- `FeaturedCard.tsx` - Top signal highlight
- `SearchFilter.tsx` - Search, categories, tags
- `TopToolsView.tsx` - Most-starred GitHub skills & MCP tab
- `SkillFinderView.tsx` - Tech → skill/MCP recommendation search
- `VibeCodingGuideView.tsx` - How to VibeCoding guide
- `BriefsGrid.tsx` / `BriefCard.tsx` - Brief listings
- `Footer.tsx` - Footer with meta info

### Adding Analytics

Add your analytics script to `index.html` or use a React analytics library.

## Project Structure

```
bot-dashboards/
├── public/
│   ├── data.json          # Dashboard data (auto-updated)
│   ├── favicon.svg
│   └── 404.html           # SPA fallback for GitHub Pages
├── src/
│   ├── components/        # React components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utilities
│   ├── types/             # TypeScript types
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles + Tailwind
├── scripts/
│   └── update-data.cjs    # Bot data update script
├── .github/workflows/
│   └── update-data.yml    # GitHub Actions workflow
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── README.md
```

## License

MIT - Feel free to use for your own curated digest!

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a PR

---

**Built with** ❤️ using React, Vite, Tailwind CSS, and GitHub Actions

**Live at:** https://limzhenzhuo.github.io/bot-dashboards/
