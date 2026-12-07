/**
 * Data Update Script for Live Dashboards
 * 
 * Fetches real data from multiple sources:
 * - Hacker News: Top tech stories
 * - Dev.to: Latest developer articles
 * - GitHub Trending: Trending repositories
 * - arXiv: Latest AI/ML research papers
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'public', 'data.json');

// Real data sources
const SOURCES = {
  hackernews: 'https://hacker-news.firebaseio.com/v0/topstories.json',
  hackernewsItem: 'https://hacker-news.firebaseio.com/v0/item/',
  devto: 'https://dev.to/api/articles?per_page=20',
  githubTrending: 'https://ghapi.huchen.dev/repositories?since=daily&language=',
  arxiv: 'http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL&sortBy=submittedDate&sortOrder=descending&max_results=20',
};

async function fetchFromSource(name, url) {
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Live-Dashboard-Bot/1.0',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('xml')) {
      return await response.text();
    }
    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch from ${name}:`, error.message);
    return null;
  }
}

// Parse arXiv XML response
function parseArxivXml(xmlText) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  
  while ((match = entryRegex.exec(xmlText)) !== null) {
    const entry = match[1];
    const getTag = (tag) => {
      const regex = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`);
      const m = entry.match(regex);
      return m ? m[1].trim() : '';
    };
    
    const title = getTag('title').replace(/\n/g, ' ').trim();
    const summary = getTag('summary').replace(/\n/g, ' ').trim();
    const link = getTag('id');
    const published = getTag('published');
    const authors = [...entry.matchAll(/<author><name>([^<]+)<\/name><\/author>/g)].map(m => m[1]);
    const categories = [...entry.matchAll(/<category term="([^"]+)"\/>/g)].map(m => m[1]);
    
    if (title && link) {
      entries.push({ title, summary, link, published, authors, categories });
    }
  }
  return entries;
}

// Transform Hacker News stories
function transformHackerNews(stories) {
  return stories.map(story => ({
    id: `hn-${story.id}`,
    title: story.title || 'Untitled',
    category: 'Tech News',
    summary: story.text ? story.text.slice(0, 300) : (story.title || 'No summary available'),
    tags: ['hackernews', 'tech', ...(story.url ? ['link'] : ['discussion'])],
    sourceUrl: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
    publishedAt: new Date(story.time * 1000).toISOString(),
  })).filter(s => s.title && s.sourceUrl);
}

// Transform Dev.to articles
function transformDevTo(articles) {
  return articles.map(article => ({
    id: `devto-${article.id}`,
    title: article.title,
    category: 'Developer Articles',
    summary: article.description || article.body_markdown?.slice(0, 300) || 'No summary available',
    tags: ['devto', ...article.tag_list, article.tag_list[0] || 'programming'].filter(Boolean),
    sourceUrl: article.url,
    publishedAt: article.published_at,
  })).filter(a => a.title && a.sourceUrl);
}

// Transform GitHub Trending repos
function transformGitHubTrending(repos) {
  return repos.map(repo => ({
    id: `gh-${repo.id}`,
    title: repo.name,
    category: 'Open-Source & Dev',
    summary: repo.description || `Trending ${repo.language || 'repository'} on GitHub`,
    tags: ['github', 'trending', repo.language, 'open-source'].filter(Boolean),
    sourceUrl: repo.url,
    publishedAt: new Date().toISOString(), // Trending doesn't have a date
  })).filter(r => r.title && r.sourceUrl);
}

// Transform arXiv papers
function transformArxiv(papers) {
  return papers.map(paper => ({
    id: `arxiv-${paper.link.split('/').pop()}`,
    title: paper.title,
    category: 'Research Papers',
    summary: paper.summary.slice(0, 300),
    tags: ['arxiv', 'research', 'paper', ...paper.categories.slice(0, 3)],
    sourceUrl: paper.link,
    publishedAt: paper.published,
  })).filter(p => p.title && p.sourceUrl);
}

async function fetchAllSources() {
  console.log('📡 Fetching from all sources...');
  
  const allBriefs = [];
  
  // 1. Hacker News - Top 15 stories
  console.log('  → Hacker News...');
  const hnIds = await fetchFromSource('hackernews', SOURCES.hackernews);
  if (hnIds && hnIds.length > 0) {
    const topIds = hnIds.slice(0, 15);
    const storyPromises = topIds.map(id => 
      fetchFromSource(`hn-${id}`, `${SOURCES.hackernewsItem}${id}.json`)
    );
    const stories = (await Promise.all(storyPromises)).filter(Boolean);
    const hnBriefs = transformHackerNews(stories);
    allBriefs.push(...hnBriefs);
    console.log(`    ✓ ${hnBriefs.length} stories`);
  }
  
  // 2. Dev.to - Latest articles
  console.log('  → Dev.to...');
  const devtoArticles = await fetchFromSource('devto', SOURCES.devto);
  if (devtoArticles && devtoArticles.length > 0) {
    const devtoBriefs = transformDevTo(devtoArticles.slice(0, 10));
    allBriefs.push(...devtoBriefs);
    console.log(`    ✓ ${devtoBriefs.length} articles`);
  }
  
  // 3. GitHub Trending - Multiple languages
  console.log('  → GitHub Trending...');
  const languages = ['typescript', 'python', 'rust', 'go', 'javascript'];
  for (const lang of languages) {
    const repos = await fetchFromSource(`github-${lang}`, `${SOURCES.githubTrending}${lang}`);
    if (repos && repos.length > 0) {
      const ghBriefs = transformGitHubTrending(repos.slice(0, 3));
      allBriefs.push(...ghBriefs);
      console.log(`    ✓ ${ghBriefs.length} ${lang} repos`);
    }
  }
  
  // 4. arXiv - Latest AI/ML papers
  console.log('  → arXiv...');
  const arxivXml = await fetchFromSource('arxiv', SOURCES.arxiv);
  if (arxivXml) {
    const papers = parseArxivXml(arxivXml);
    const arxivBriefs = transformArxiv(papers.slice(0, 10));
    allBriefs.push(...arxivBriefs);
    console.log(`    ✓ ${arxivBriefs.length} papers`);
  }
  
  return allBriefs;
}

function categorizeBrief(brief) {
  const title = brief.title.toLowerCase();
  const tags = brief.tags.map(t => t.toLowerCase());
  const allText = `${title} ${tags.join(' ')}`;
  
  if (tags.includes('arxiv') || tags.includes('research') || tags.includes('paper')) {
    return 'Research Papers';
  }
  if (tags.includes('github') || tags.includes('trending') || tags.includes('open-source')) {
    return 'Open-Source & Dev';
  }
  if (tags.includes('hackernews') || tags.includes('tech')) {
    return 'Tech News';
  }
  if (tags.includes('devto') || tags.includes('developer') || tags.includes('programming')) {
    return 'Developer Articles';
  }
  if (allText.includes('ai') || allText.includes('ml') || allText.includes('machine learning') || 
      allText.includes('llm') || allText.includes('gpt') || allText.includes('neural')) {
    return 'AI & Models';
  }
  if (allText.includes('benchmark') || allText.includes('performance') || allText.includes('infrastructure')) {
    return 'Benchmarks & Infra';
  }
  return 'Tech News';
}

function buildDashboardData(briefs) {
  const now = new Date();
  
  // Categorize all briefs
  const categorized = briefs.map(b => ({
    ...b,
    category: categorizeBrief(b),
  }));
  
  // Sort by date (newest first)
  categorized.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  
  // Take top 20
  const topBriefs = categorized.slice(0, 20);
  
  // Featured = first brief
  const featured = topBriefs[0] || null;
  const remainingBriefs = topBriefs.slice(1);
  
  // Stats
  const categories = [...new Set(topBriefs.map(b => b.category))];
  const stats = {
    totalBriefs: topBriefs.length,
    researchPapers: topBriefs.filter(b => b.category === 'Research Papers').length,
    openSourceReleases: topBriefs.filter(b => b.category === 'Open-Source & Dev').length,
    actionableTools: topBriefs.filter(b => b.category === 'Actionable Tools').length,
  };
  
  // Category counts
  const categoryCounts = {};
  categories.forEach(cat => {
    categoryCounts[cat.toLowerCase().replace(/ & /g, '-').replace(/\s+/g, '-')] = 
      topBriefs.filter(b => b.category === cat).length;
  });
  
  return {
    meta: {
      version: '1.0',
      lastUpdated: now.toISOString(),
      source: 'Auto-Updated by Bot (HN, Dev.to, GitHub, arXiv)',
      schemaVersion: '1.0',
    },
    stats,
    featured: featured ? {
      ...featured,
      whyItMatters: 'This is the latest significant development from our curated sources, selected for its potential impact on the tech community.',
      tags: [...featured.tags, 'featured'],
    } : null,
    briefs: remainingBriefs,
    categories: [
      { id: 'all', label: 'All', count: topBriefs.length },
      { id: 'ai-models', label: 'AI & Models', count: categoryCounts['ai-models'] || 0 },
      { id: 'research-papers', label: 'Research Papers', count: categoryCounts['research-papers'] || 0 },
      { id: 'open-source', label: 'Open-Source & Dev', count: categoryCounts['open-source-dev'] || 0 },
      { id: 'benchmarks', label: 'Benchmarks & Infra', count: categoryCounts['benchmarks-infra'] || 0 },
      { id: 'tech-news', label: 'Tech News', count: categoryCounts['tech-news'] || 0 },
      { id: 'developer-articles', label: 'Developer Articles', count: categoryCounts['developer-articles'] || 0 },
    ],
  };
}

function generateFallbackData() {
  const now = new Date();
  return {
    meta: {
      version: '1.0',
      lastUpdated: now.toISOString(),
      source: 'Auto-Updated by Bot (fallback)',
      schemaVersion: '1.0',
    },
    stats: { totalBriefs: 0, researchPapers: 0, openSourceReleases: 0, actionableTools: 0 },
    featured: null,
    briefs: [],
    categories: [
      { id: 'all', label: 'All', count: 0 },
      { id: 'ai-models', label: 'AI & Models', count: 0 },
      { id: 'research-papers', label: 'Research Papers', count: 0 },
      { id: 'open-source', label: 'Open-Source & Dev', count: 0 },
      { id: 'benchmarks', label: 'Benchmarks & Infra', count: 0 },
    ],
  };
}

async function main() {
  console.log('🤖 Live Dashboard Bot - Starting data update...');
  
  let newData;
  
  try {
    const allBriefs = await fetchAllSources();
    
    if (allBriefs.length > 0) {
      console.log(`📊 Total fetched: ${allBriefs.length} briefs`);
      newData = buildDashboardData(allBriefs);
    } else {
      console.log('⚠️ No data fetched, using fallback');
      newData = generateFallbackData();
    }
  } catch (error) {
    console.error('❌ Fetch failed:', error.message);
    newData = generateFallbackData();
  }
  
  // Read existing data to compare
  let existingData = null;
  try {
    const existingContent = fs.readFileSync(DATA_FILE, 'utf-8');
    existingData = JSON.parse(existingContent);
  } catch (error) {
    console.log('📄 No existing data.json found, creating new one');
  }
  
  // Check if data actually changed
  const newDataStr = JSON.stringify(newData, null, 2);
  const existingDataStr = existingData ? JSON.stringify(existingData, null, 2) : '';
  
  if (newDataStr === existingDataStr) {
    console.log('✅ No changes detected, data.json is up to date');
    process.exit(0);
  }
  
  // Write new data
  fs.writeFileSync(DATA_FILE, newDataStr);
  console.log('✅ data.json updated successfully');
  console.log(`📊 Stats: ${newData.stats.totalBriefs} briefs, ${newData.stats.researchPapers} papers, ${newData.stats.openSourceReleases} OSS, ${newData.stats.actionableTools} tools`);
  console.log(`📂 Categories: ${newData.categories.map(c => `${c.label}:${c.count}`).join(', ')}`);
}

main().catch(error => {
  console.error('❌ Update failed:', error);
  process.exit(1);
});