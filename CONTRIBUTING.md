# Contributing to Live Dashboards

Thank you for your interest in contributing! This guide will help you get started.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- npm 10+
- Git

### Development Setup

```bash
# Clone the repository
git clone https://github.com/LimZhenZhuo/bot-dashboards.git
cd bot-dashboards

# Install dependencies
npm install

# Start development server
npm run dev
```

The dev server will start at `http://localhost:3000`.

## 📁 Project Structure

```
bot-dashboards/
├── public/                 # Static assets (served as-is)
│   ├── data.json          # Dashboard data (auto-updated by bot)
│   ├── manifest.json      # PWA manifest
│   ├── sw.js              # Service worker
│   ├── feed.xml           # RSS 2.0 feed
│   ├── feed.atom          # Atom 1.0 feed
│   ├── favicon.svg        # App icon
│   └── 404.html           # SPA fallback for GitHub Pages
├── src/
│   ├── components/        # React components
│   │   ├── Header.tsx
│   │   ├── StatsBar.tsx
│   │   ├── FeaturedCard.tsx
│   │   ├── SearchFilter.tsx
│   │   ├── BriefCard.tsx
│   │   ├── BriefsGrid.tsx
│   │   ├── Footer.tsx
│   │   └── PWAInstallPrompt.tsx
│   ├── hooks/             # Custom React hooks
│   │   ├── useDashboardData.ts
│   │   ├── useTheme.ts
│   │   └── useKeyboardShortcuts.ts
│   ├── lib/               # Utility functions
│   │   └── utils.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts
│   ├── test/              # Test setup
│   │   └── setup.ts
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles (Tailwind v4)
├── scripts/
│   └── update-data.cjs    # Bot data update script
├── .github/workflows/
│   └── update-data.yml    # GitHub Actions workflow
├── vitest.config.ts       # Vitest configuration
├── tailwind.config.js     # Tailwind CSS config
├── vite.config.ts         # Vite configuration
└── package.json
```

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

### Writing Tests

- Place test files next to the code they test: `ComponentName.test.tsx`
- Use Vitest + React Testing Library
- Follow the existing test patterns in `src/lib/utils.test.ts`

### Test Commands

```json
{
  "test": "vitest",
  "test:ui": "vitest --ui",
  "test:coverage": "vitest --coverage",
  "test:run": "vitest run"
}
```

## 🤖 Bot Data Script

The `scripts/update-data.cjs` fetches data from multiple sources:

- **Hacker News** - Top tech stories
- **Dev.to** - Developer articles
- **GitHub Search** - Popular repositories
- **arXiv** - AI/ML research papers

### Adding New Data Sources

1. Add source URL to `SOURCES` object
2. Create transform function (e.g., `transformNewSource`)
3. Add fetch call in `fetchAllSources()`
4. Update categorization in `categorizeBrief()`
5. Test locally: `node scripts/update-data.cjs`

### Data Schema

```typescript
interface Brief {
  id: string;
  title: string;
  category: string;
  summary: string;
  tags: string[];
  sourceUrl: string;
  publishedAt: string; // ISO 8601
}

interface FeaturedBrief extends Brief {
  whyItMatters: string;
}
```

## 🎨 Styling

### Tailwind v4

This project uses Tailwind CSS v4 with CSS-first configuration in `src/index.css`.

### Color System

Category colors are defined as CSS custom properties:

```css
:root {
  --color-category-ai: #0284c7;
  --color-category-research: #a855f7;
  --color-category-oss: #16a34a;
  --color-category-security: #dc2626;
  --color-category-tech: #d97706;
  --color-category-dev: #059669;
  --color-category-benchmarks: #ea580c;
}
```

### Dark Mode

Dark mode colors are automatically applied via `@media (prefers-color-scheme: dark)` and `.dark` class.

## ♿ Accessibility

- Semantic HTML5 elements
- Proper heading hierarchy (h1 → h2 → h3)
- Focus visible styles
- ARIA labels and roles
- Keyboard navigation support
- Reduced motion support
- High contrast mode support
- Skip links

## 📱 PWA Features

- Web App Manifest (`manifest.json`)
- Service Worker with caching strategies
- Install prompt with smart timing
- Offline support
- App shortcuts

## 🔄 GitHub Actions Workflow

The `.github/workflows/update-data.yml` runs every 6 hours:

1. **Update Data** - Runs `scripts/update-data.cjs`
2. **Commit Changes** - If data.json changed
3. **Deploy** - Builds and deploys to GitHub Pages

### Manual Trigger

Go to Actions → Update Data & Deploy → Run workflow

## 📝 Code Style

### TypeScript

- Strict mode enabled
- Explicit types for props and hooks
- No `any` types

### React

- Functional components with hooks
- Custom hooks for logic reuse
- Proper TypeScript interfaces

### CSS

- Tailwind utility classes
- CSS custom properties for theming
- `@utility` for custom utilities

## 🐛 Bug Reports

When filing issues, include:

1. Steps to reproduce
2. Expected vs actual behavior
3. Browser/OS version
4. Screenshots if applicable

## 💡 Feature Requests

Open an issue with:

1. Use case description
2. Proposed solution
3. Alternatives considered
4. Additional context

## 📄 License

MIT License - see LICENSE file for details.

---

**Questions?** Open a discussion or issue on GitHub!