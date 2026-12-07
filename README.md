# Live Dashboards - Curated Tech / Research Digest

[![Live Demo](https://img.shields.io/badge/Live%20Demo-https://limzhenzhuo.github.io/bot-dashboards/-0ea5e9?style=for-the-badge&logo=githubpages&logoColor=white)](https://limzhenzhuo.github.io/bot-dashboards/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Deployed-brightgreen?style=for-the-badge&logo=github)](https://github.com/LimZhenZhuo/bot-dashboards/actions)
[![Auto-Updated](https://img.shields.io/badge/Auto--Updated-Every%206%20Hours-orange?style=for-the-badge&logo=githubactions)](https://github.com/LimZhenZhuo/bot-dashboards/actions/workflows/update-data.yml)

**🔗 Live Site: https://limzhenzhuo.github.io/bot-dashboards/**

A modern, auto-updating dashboard for curated tech and research briefs. Built with React + Vite + Tailwind CSS, designed for GitHub Pages deployment with automated bot updates.

## Features

- **Live Header & Quick-Stats Bar**: Auto-updated status badge, last updated timestamp, sync controls, and live counters
- **Featured Top Signal Card**: Primary breakthrough highlight with category badge, summary, "Why It Matters" callout, clickable tags, and source link
- **Instant Search & Filtering**: Real-time search, category pills (All, AI & Models, Research Papers, Open-Source & Dev, Benchmarks & Infra), and tag filtering
- **Plug-and-Play `data.json` Loader**: Automatically fetches `./data.json` on load with graceful fallback to built-in sample data
- **Dark/Light Theme Toggle**: Persisted preference with system detection
- **Keyboard Shortcuts**: Power-user navigation (/, j/k, Enter, Ctrl+T, Ctrl+E, Ctrl+R)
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
    { "id": "research-papers", "label": "Research Papers", count: 2 },
    { "id": "open-source", "label": "Open-Source & Dev", count: 3 },
    { "id": "benchmarks", "label": "Benchmarks & Infra", count: 1 }
  ]
}
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus search |
| `j` / `↓` | Next item |
| `k` / `↑` | Previous item |
| `Enter` | Open selected item |
| `Ctrl+T` | Toggle theme |
| `Ctrl+E` | Export JSON |
| `Ctrl+Shift+E` | Export CSV |
| `Ctrl+R` | Refresh data |
| `Shift+/` | Show help |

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
- `Header.tsx` - Top bar with controls
- `StatsBar.tsx` - Quick stats counters
- `FeaturedCard.tsx` - Top signal highlight
- `SearchFilter.tsx` - Search, categories, tags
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
