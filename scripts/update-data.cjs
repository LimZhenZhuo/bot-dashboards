/**
 * Data Update Script for Live Dashboards
 * 
 * Fetches real data from multiple sources with:
 * - Retry logic with exponential backoff
 * - Rate limiting per API
 * - Deduplication across sources
 * - Smart categorization
 * - Comprehensive error handling
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'public', 'data.json');

// Configuration
const CONFIG = {
  maxRetries: 3,
  baseRetryDelay: 1000, // ms
  maxBriefs: 20,
  rateLimits: {
    devto: { requests: 1000, window: 3600000 }, // 1000/hr
    arxiv: { requests: 1, window: 3000 }, // 1/3sec
    github: { requests: 30, window: 60000 }, // 30/min (search API)
    hackernews: { requests: 100, window: 60000 }, // generous
  },
  categories: [
    'AI & Models',
    'Research Papers',
    'Open-Source & Dev',
    'Tech News',
    'Developer Articles',
    'Benchmarks & Infra',
    'Security',
  ],
};

// Rate limiter
class RateLimiter {
  constructor() {
    this.requests = new Map();
  }
  
  async wait(key, limit) {
    const now = Date.now();
    const windowStart = now - limit.window;
    
    if (!this.requests.has(key)) {
      this.requests.set(key, []);
    }
    
    const timestamps = this.requests.get(key).filter(t => t > windowStart);
    
    if (timestamps.length >= limit.requests) {
      const oldest = timestamps[0];
      const waitTime = oldest + limit.window - now + 100;
      console.log(`  ⏳ Rate limit for ${key}, waiting ${waitTime}ms`);
      await new Promise(r => setTimeout(r, waitTime));
      return this.wait(key, limit);
    }
    
    timestamps.push(now);
    this.requests.set(key, timestamps);
  }
}

const rateLimiter = new RateLimiter();

// Real data sources
const SOURCES = {
  hackernews: 'https://hacker-news.firebaseio.com/v0/topstories.json',
  hackernewsItem: 'https://hacker-news.firebaseio.com/v0/item/',
  devto: 'https://dev.to/api/articles?per_page=20',
  githubSearch: 'https://api.github.com/search/repositories?q=stars:>1000+pushed:>2024-01-01&sort=stars&order=desc&per_page=20',
  arxiv: 'http://export.arxiv.org/api/query?search_query=cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL+OR+cat:cs.CV+OR+cat:cs.RO&sortBy=submittedDate&sortOrder=descending&max_results=20',
};

// Retry with exponential backoff
async function fetchWithRetry(name, url, options = {}) {
  const { maxRetries = CONFIG.maxRetries, baseDelay = CONFIG.baseRetryDelay } = options;
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // Apply rate limiting
      if (CONFIG.rateLimits[name]) {
        await rateLimiter.wait(name, CONFIG.rateLimits[name]);
      }
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Live-Dashboard-Bot/1.0',
          ...(options.headers || {}),
        },
        ...options,
      });
      
      // Handle rate limit headers
      const rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
      const rateLimitReset = response.headers.get('x-ratelimit-reset');
      const retryAfter = response.headers.get('retry-after');
      
      if (rateLimitRemaining !== null) {
        console.log(`  📊 ${name} rate limit remaining: ${rateLimitRemaining}`);
      }
      
      if (!response.ok) {
        // Handle 429 Too Many Requests
        if (response.status === 429) {
          const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : 60000;
          console.log(`  ⏳ ${name} rate limited, waiting ${waitTime}ms`);
          await new Promise(r => setTimeout(r, waitTime));
          if (attempt < maxRetries) continue;
        }
        // Don't retry 4xx errors (except 429)
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        throw new Error(`HTTP ${response.status}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('xml')) {
        return await response.text();
      }
      return await response.json();
      
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries) {
        const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
        console.log(`  ⚠️ ${name} attempt ${attempt + 1} failed: ${error.message}. Retrying in ${Math.round(delay)}ms...`);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }
  
  console.error(`❌ ${name} failed after ${maxRetries + 1} attempts:`, lastError.message);
  return null;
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
    // Trending signals
    hnScore: story.score || 0,
    hnComments: story.descendants || 0,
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

// Transform GitHub Search repos
function transformGitHubTrending(repos) {
  return repos.map(repo => ({
    id: `gh-${repo.id}`,
    title: repo.name,
    category: 'Open-Source & Dev',
    summary: repo.description || `Popular ${repo.language || 'repository'} on GitHub (${repo.stargazers_count.toLocaleString()} ⭐)`,
    tags: ['github', 'popular', repo.language, 'open-source'].filter(Boolean),
    sourceUrl: repo.html_url,
    publishedAt: repo.pushed_at || repo.created_at || new Date().toISOString(),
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

async function fetchAllSources() {
  console.log('📡 Fetching from all sources...');
  
  const allBriefs = [];
  
  // 1. Hacker News - Top 15 stories
  console.log('  → Hacker News...');
  const hnIds = await fetchWithRetry('hackernews', SOURCES.hackernews);
  if (hnIds && hnIds.length > 0) {
    const topIds = hnIds.slice(0, 15);
    const storyPromises = topIds.map(id => 
      fetchWithRetry(`hn-${id}`, `${SOURCES.hackernewsItem}${id}.json`)
    );
    const stories = (await Promise.all(storyPromises)).filter(Boolean);
    const hnBriefs = transformHackerNews(stories);
    allBriefs.push(...hnBriefs);
    console.log(`    ✓ ${hnBriefs.length} stories`);
  }
  
  // 2. Dev.to - Latest articles
  console.log('  → Dev.to...');
  const devtoArticles = await fetchWithRetry('devto', SOURCES.devto);
  if (devtoArticles && devtoArticles.length > 0) {
    const devtoBriefs = transformDevTo(devtoArticles.slice(0, 10));
    allBriefs.push(...devtoBriefs);
    console.log(`    ✓ ${devtoBriefs.length} articles`);
  }
  
  // 3. GitHub Search - Popular repos (replaces broken ghapi)
  console.log('  → GitHub Search...');
  const githubSearch = await fetchWithRetry('github', SOURCES.githubSearch);
  if (githubSearch && githubSearch.items) {
    const ghBriefs = transformGitHubTrending(githubSearch.items.slice(0, 15));
    allBriefs.push(...ghBriefs);
    console.log(`    ✓ ${ghBriefs.length} repos`);
  }
  
  // 4. arXiv - Latest AI/ML papers
  console.log('  → arXiv...');
  const arxivXml = await fetchWithRetry('arxiv', SOURCES.arxiv);
  if (arxivXml) {
    const papers = parseArxivXml(arxivXml);
    const arxivBriefs = transformArxiv(papers.slice(0, 10));
    allBriefs.push(...arxivBriefs);
    console.log(`    ✓ ${arxivBriefs.length} papers`);
  }
  
  return allBriefs;
}

// Deduplication: remove similar articles by URL and title similarity
function deduplicateBriefs(briefs) {
  const seen = new Set();
  const unique = [];
  
  for (const brief of briefs) {
    // Normalize URL for comparison
    const normalizedUrl = brief.sourceUrl
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/\/$/, '')
      .toLowerCase();
    
    // Create title fingerprint (first 50 chars, lowercase, alphanumeric only)
    const titleFingerprint = brief.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 50);
    
    const key = `${normalizedUrl}|${titleFingerprint}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(brief);
    } else {
      console.log(`  🔄 Duplicate removed: ${brief.title.slice(0, 50)}...`);
    }
  }
  
  console.log(`  🔍 Deduplicated: ${briefs.length} → ${unique.length}`);
  return unique;
}

// Calculate trending score based on engagement signals
function calculateTrendingScore(brief) {
  const now = Date.now();
  const published = new Date(brief.publishedAt).getTime();
  const ageHours = (now - published) / (1000 * 60 * 60);
  
  // Base score from engagement signals
  let score = 0;
  
  // Hacker News signals
  if (brief.hnScore) {
    score += brief.hnScore * 2; // Score is strong signal
  }
  if (brief.hnComments) {
    score += brief.hnComments * 1.5; // Comments indicate discussion
  }
  
  // GitHub stars (if available)
  if (brief.ghStars) {
    score += Math.log10(brief.ghStars + 1) * 10;
  }
  
  // Dev.to reactions (if available)
  if (brief.devtoReactions) {
    score += brief.devtoReactions * 0.5;
  }
  
  // Time decay - newer content gets boost
  const timeDecay = Math.max(0, 1 - ageHours / 48); // Decay over 48 hours
  score *= (0.5 + timeDecay * 0.5);
  
  return Math.round(score);
}

// Enhanced categorization with source-aware logic
function categorizeBrief(brief) {
  const title = brief.title.toLowerCase();
  const tags = brief.tags.map(t => t.toLowerCase());
  const source = tags[0] || ''; // First tag is usually source
  const allText = `${title} ${tags.join(' ')}`;
  
  // Source-based categorization (most reliable)
  if (source === 'arxiv') return 'Research Papers';
  if (source === 'github') return 'Open-Source & Dev';
  if (source === 'hackernews') return 'Tech News';
  if (source === 'devto') return 'Developer Articles';
  
  // Content-based categorization
  if (tags.includes('paper') || tags.includes('research') || allText.includes('arxiv')) {
    return 'Research Papers';
  }
  if (tags.includes('github') || tags.includes('trending') || tags.includes('open-source') || 
      allText.includes('repository') || allText.includes('open source')) {
    return 'Open-Source & Dev';
  }
  if (allText.includes('security') || allText.includes('vulnerability') || allText.includes('exploit') ||
      allText.includes('breach') || allText.includes('cve') || allText.includes('rce')) {
    return 'Security';
  }
  if (allText.includes('ai') || allText.includes('ml') || allText.includes('machine learning') || 
      allText.includes('llm') || allText.includes('gpt') || allText.includes('neural') ||
      allText.includes('transformer') || allText.includes('diffusion')) {
    return 'AI & Models';
  }
  if (allText.includes('benchmark') || allText.includes('performance') || allText.includes('infrastructure') ||
      allText.includes('kubernetes') || allText.includes('docker') || allText.includes('cloud')) {
    return 'Benchmarks & Infra';
  }
  if (tags.includes('hackernews') || tags.includes('tech')) {
    return 'Tech News';
  }
  if (tags.includes('devto') || tags.includes('developer') || tags.includes('programming') ||
      allText.includes('tutorial') || allText.includes('guide') || allText.includes('how to')) {
    return 'Developer Articles';
  }
  return 'Tech News';
}

function buildDashboardData(briefs) {
  const now = new Date();
  
  // Deduplicate first
  const uniqueBriefs = deduplicateBriefs(briefs);
  
  // Categorize all briefs and calculate trending scores
  const categorized = uniqueBriefs.map(b => ({
    ...b,
    category: categorizeBrief(b),
      trendingScore: calculateTrendingScore(b),
  }));
  
  // Sort by date (newest first)
  categorized.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  
  // Ensure category diversity: take top N from each category, then fill remaining by date
  const categoryOrder = [
    'AI & Models',
    'Research Papers',
    'Open-Source & Dev',
    'Security',
    'Tech News',
    'Developer Articles',
    'Benchmarks & Infra',
  ];
  
  const perCategory = 3; // Max per category
  const selected = [];
  const used = new Set();
  
  // First pass: take top perCategory from each category
  for (const cat of categoryOrder) {
    const catBriefs = categorized.filter(b => b.category === cat);
    for (const brief of catBriefs.slice(0, perCategory)) {
      if (!used.has(brief.id)) {
        selected.push(brief);
        used.add(brief.id);
      }
    }
  }
  
  // Second pass: fill remaining slots by date
  const remaining = categorized.filter(b => !used.has(b.id));
  for (const brief of remaining) {
    if (selected.length >= 20) break;
    selected.push(brief);
    used.add(brief.id);
  }
  
  const topBriefs = selected.slice(0, 20);
  
    // Mark trending articles (top 20% by trending score)
    const trendingThreshold = topBriefs.length > 0 
      ? topBriefs.sort((a, b) => b.trendingScore - a.trendingScore)[Math.floor(topBriefs.length * 0.2)].trendingScore
      : 0;
  
    const briefsWithTrending = topBriefs.map(b => ({
      ...b,
      isTrending: b.trendingScore >= trendingThreshold && b.trendingScore > 10,
    }));
  
  // Featured = first brief
    const featured = briefsWithTrending[0] || null;
    const remainingBriefs = briefsWithTrending.slice(1);
  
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
  
  // Build category list dynamically
  const categoryList = [
    { id: 'all', label: 'All', count: topBriefs.length },
  ];
  
  for (const cat of categoryOrder) {
    const count = categoryCounts[cat.toLowerCase().replace(/ & /g, '-').replace(/\s+/g, '-')] || 0;
    if (count > 0) {
      categoryList.push({
        id: cat.toLowerCase().replace(/ & /g, '-').replace(/\s+/g, '-'),
        label: cat,
        count,
      });
    }
  }
  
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
    categories: categoryList,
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

// Generate RSS 2.0 feed
function generateRSSFeed(data) {
  const siteUrl = 'https://limzhenzhuo.github.io/bot-dashboards/';
  const feedUrl = `${siteUrl}feed.xml`;
  const now = new Date();
  
  const allItems = [];
  if (data.featured) allItems.push(data.featured);
  allItems.push(...data.briefs);
  
  const rssItems = allItems.map(item => {
    const pubDate = new Date(item.publishedAt).toUTCString();
    const guid = item.sourceUrl;
    const description = item.summary.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const title = item.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const link = item.sourceUrl;
    const categories = item.tags.map(t => `<category>${t}</category>`).join('\n      ');
    
    return `    <item>
      <title>${title}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${guid}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
      ${categories}
    </item>`;
  }).join('\n');
  
  const lastBuildDate = new Date(data.meta.lastUpdated).toUTCString();
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Live Dashboards - Curated Tech / Research Digest</title>
    <link>${siteUrl}</link>
    <description>Auto-updated curated tech and research digest from Hacker News, Dev.to, GitHub, and arXiv</description>
    <language>en-US</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
    <generator>Live Dashboard Bot</generator>
    <ttl>360</ttl>
${rssItems}
  </channel>
</rss>`;
}

// Generate sitemap.xml
function generateSitemap(data) {
  const siteUrl = 'https://limzhenzhuo.github.io/bot-dashboards/';
  const now = new Date().toISOString().split('T')[0];
  
  const allItems = [];
  if (data.featured) allItems.push(data.featured);
  allItems.push(...data.briefs);
  
  const urls = allItems.map(item => {
    const lastmod = new Date(item.publishedAt).toISOString().split('T')[0];
    return `  <url>
    <loc>${item.sourceUrl}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join('\n');
  
  // Add main page
  const mainPage = `  <url>
    <loc>${siteUrl}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${mainPage}
${urls}
</urlset>`;
}

// Generate Atom 1.0 feed
function generateAtomFeed(data) {
  const siteUrl = 'https://limzhenzhuo.github.io/bot-dashboards/';
  const feedUrl = `${siteUrl}feed.atom`;
  const now = new Date().toISOString();
  
  const allItems = [];
  if (data.featured) allItems.push(data.featured);
  allItems.push(...data.briefs);
  
  const atomEntries = allItems.map(item => {
    const published = new Date(item.publishedAt).toISOString();
    const updated = published;
    const title = item.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const summary = item.summary.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const link = item.sourceUrl;
    const id = item.sourceUrl;
    const categories = item.tags.map(t => `<category term="${t}" />`).join('\n      ');
    
    return `    <entry>
      <title>${title}</title>
      <link href="${link}" />
      <id>${id}</id>
      <published>${published}</published>
      <updated>${updated}</updated>
      <summary type="html">${summary}</summary>
      ${categories}
    </entry>`;
  }).join('\n');
  
  const updated = new Date(data.meta.lastUpdated).toISOString();
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Live Dashboards - Curated Tech / Research Digest</title>
  <link href="${siteUrl}" />
  <link href="${feedUrl}" rel="self" />
  <id>${siteUrl}</id>
  <updated>${updated}</updated>
  <subtitle>Auto-updated curated tech and research digest</subtitle>
  <generator uri="https://github.com/LimZhenZhuo/bot-dashboards">Live Dashboard Bot</generator>
${atomEntries}
</feed>`;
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
  
  // Generate RSS feed
  try {
    const rssFeed = generateRSSFeed(newData);
    fs.writeFileSync(path.join(__dirname, '..', 'public', 'feed.xml'), rssFeed);
    console.log('📡 RSS feed generated: feed.xml');
  } catch (error) {
    console.error('❌ RSS generation failed:', error.message);
  }
  
  // Generate Atom feed
  try {
    const atomFeed = generateAtomFeed(newData);
    fs.writeFileSync(path.join(__dirname, '..', 'public', 'feed.atom'), atomFeed);
    console.log('📡 Atom feed generated: feed.atom');
  } catch (error) {
    console.error('❌ Atom generation failed:', error.message);
  }
  
    // Generate sitemap
    try {
      const sitemap = generateSitemap(newData);
      fs.writeFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), sitemap);
      console.log('🗺️ Sitemap generated: sitemap.xml');
    } catch (error) {
      console.error('❌ Sitemap generation failed:', error.message);
    }
}

main().catch(error => {
  console.error('❌ Update failed:', error);
  process.exit(1);
});