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
    'github-mcp': { requests: 10, window: 70000 },
    'github-skills': { requests: 10, window: 70000 },
    'github-agent': { requests: 10, window: 70000 },
    'github-prompt': { requests: 10, window: 70000 },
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
  // Comma-separated topics are OR-ed by GitHub search; requiring both topics
  // (via `topic:x+topic:y`) matched only a handful of repos.
  githubMcpSearch: 'https://api.github.com/search/repositories?q=topic:mcp-server,model-context-protocol+stars:>100&sort=stars&order=desc&per_page=20',
  githubSkillsSearch: 'https://api.github.com/search/repositories?q=topic:agent-skills,copilot-skills+stars:>50&sort=stars&order=desc&per_page=15',
  githubAgentSearch: 'https://api.github.com/search/repositories?q=topic:ai-agents+topic:agent-framework+stars:>500&sort=stars&order=desc&per_page=15',
  // Prompt-engineering / prompt-skill repos for the vibe coding guide
  githubPromptSearch: 'https://api.github.com/search/repositories?q=topic:prompt-engineering,prompts+stars:>100&sort=stars&order=desc&per_page=10',
  // Applied-AI stories per industry field (feeds the "AI in Different Fields"
  // digest section). Tag-based Dev.to queries are cheap and reliable.
  devtoFieldSearch: 'https://dev.to/api/articles?tag=ai&per_page=50&top=7',
  // Per-field Dev.to tags: each field gets its own targeted query so every
  // field reliably finds at least one applied-AI story.
  devtoFieldTags: {
    healthcare: 'https://dev.to/api/articles?tag=healthtech&per_page=10&top=30',
    finance: 'https://dev.to/api/articles?tag=fintech&per_page=10&top=30',
    education: 'https://dev.to/api/articles?tag=edtech&per_page=10&top=30',
    gaming: 'https://dev.to/api/articles?tag=gamedev&per_page=10&top=30',
    science: 'https://dev.to/api/articles?tag=science&per_page=10&top=30',
    legal: 'https://dev.to/api/articles?tag=legaltech&per_page=10&top=30',
    robotics: 'https://dev.to/api/articles?tag=robotics&per_page=10&top=30',
  },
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

// Strip HTML tags and decode common entities so summaries render as plain
// text instead of leaking raw markup (e.g. HN links) into the UI, where long
// unbreakable URLs can break narrow layouts. The ampersand is built at
// runtime so these patterns survive source escaping.
function stripHtml(text) {
  const AMP = String.fromCharCode(38);
  return text
    .replace(/<[^>]*>/g, ' ')
    // Truncated source text can leave an unterminated tag at the end
    // (e.g. '<a href="https://…' with no '>'), which would render literally.
    .replace(/<[a-zA-Z/][^>]*$/, '')
    .replace(new RegExp(AMP + 'lt;', 'g'), '<')
    .replace(new RegExp(AMP + 'gt;', 'g'), '>')
    .replace(new RegExp(AMP + 'quot;', 'g'), '"')
    .replace(new RegExp(AMP + 'apos;', 'g'), "'")
    .replace(new RegExp(AMP + 'nbsp;', 'g'), ' ')
    .replace(new RegExp(AMP + '#x([0-9a-fA-F]+);', 'g'), (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(new RegExp(AMP + '#([0-9]+);', 'g'), (_, d) => String.fromCharCode(parseInt(d, 10)))
    .replace(new RegExp(AMP + 'amp;', 'g'), AMP)
    .replace(/\s+/g, ' ')
    .trim();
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
    
    const title = stripHtml(getTag('title').replace(/\n/g, ' '));
    const summary = stripHtml(getTag('summary').replace(/\n/g, ' '));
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
    summary: story.text ? stripHtml(story.text).slice(0, 300) : (story.title || 'No summary available'),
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
    summary: stripHtml(article.description || article.body_markdown?.slice(0, 300) || 'No summary available'),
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

  // 2b. Dev.to - top AI articles of the week (pool for the AI-in-fields section)
  console.log('  → Dev.to AI field stories...');
  const devtoAi = await fetchWithRetry('devto', SOURCES.devtoFieldSearch);
  if (devtoAi && devtoAi.length > 0) {
    const fieldBriefs = transformDevTo(devtoAi.slice(0, 30));
    // Dedupe against briefs already collected (same article id)
    const seenIds = new Set(allBriefs.map(b => b.id));
    const fresh = fieldBriefs.filter(b => !seenIds.has(b.id));
    allBriefs.push(...fresh);
    console.log(`    ✓ ${fresh.length} AI field stories`);
  }

  // 2c. Dev.to - per-field tags so every field reliably finds an applied-AI story
  console.log('  → Dev.to per-field stories...');
  {
    const seenIds = new Set(allBriefs.map(b => b.id));
    let added = 0;
    for (const [fieldId, url] of Object.entries(SOURCES.devtoFieldTags)) {
      const articles = await fetchWithRetry('devto', url);
      if (!Array.isArray(articles) || articles.length === 0) continue;
      const briefs = transformDevTo(articles.slice(0, 5));
      for (const brief of briefs) {
        if (seenIds.has(brief.id)) continue;
        seenIds.add(brief.id);
        // Tag the brief with its field so the matcher can find it even if
        // the title/summary wording is generic
        brief.tags.push(`field-${fieldId}`);
        allBriefs.push(brief);
        added++;
      }
    }
    console.log(`    ✓ ${added} per-field stories`);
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

// ── Top Tools: most-starred MCP servers, skills, and agent tooling ──────────

/** Categorize a repo by its kind: MCP Server, Agent Skill, or Agent Tooling.
 *  This is the category shown in the UI (kind filter pills). */
function categorizeTool(repo) {
  const name = (repo.name || '').toLowerCase();
  const desc = (repo.description || '').toLowerCase();
  const topics = (repo.topics || []).map(t => t.toLowerCase());

  if (
    topics.includes('mcp-server') ||
    topics.includes('model-context-protocol') ||
    name.includes('mcp') ||
    desc.includes('mcp') ||
    desc.includes('model context protocol')
  ) return 'MCP Server';

  if (
    topics.includes('agent-skills') ||
    topics.includes('copilot-skills') ||
    name.includes('skill') ||
    desc.includes('agent skill') ||
    desc.includes('copilot skill')
  ) return 'Agent Skill';

  return 'Agent Tooling';
}

/** True if the repo is genuinely agent-tooling related (guards against
 *  repos that merely add trendy topics like mcp-server for visibility). */
function isAgentTooling(repo) {
  const name = (repo.name || '').toLowerCase();
  const desc = (repo.description || '').toLowerCase();
  const topics = (repo.topics || []).map(t => t.toLowerCase());
  const haystack = `${name} ${desc}`;

  const mcpSignal =
    topics.includes('mcp-server') || topics.includes('model-context-protocol') ||
    name.includes('mcp') || desc.includes('mcp') || desc.includes('model context protocol');
  const skillSignal =
    topics.includes('agent-skills') || topics.includes('copilot-skills') ||
    name.includes('skill') || desc.includes('agent skill') || desc.includes('copilot skill');
  const agentSignal =
    topics.includes('ai-agents') || topics.includes('agent-framework') ||
    desc.includes('ai agent') || desc.includes('agent framework') ||
    desc.includes('llm agent') || desc.includes('agent tool');

  return mcpSignal || skillSignal || agentSignal;
}

async function fetchTopTools() {
  console.log('🛠️  Fetching top agent tooling repos (MCP / skills / frameworks)...');
  // Use GITHUB_TOKEN when available (GitHub Actions) for 30 req/min
  // instead of the 10 req/min unauthenticated search limit
  const githubHeaders = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};

  const searches = [
    fetchWithRetry('github-mcp', SOURCES.githubMcpSearch, { headers: githubHeaders }),
    fetchWithRetry('github-skills', SOURCES.githubSkillsSearch, { headers: githubHeaders }),
    fetchWithRetry('github-agent', SOURCES.githubAgentSearch, { headers: githubHeaders }),
  ];
  const results = await Promise.allSettled(searches);

  const byId = new Map();
  const now = Date.now();
  for (const result of results) {
    if (result.status !== 'fulfilled' || !result.value || !result.value.items) continue;
    for (const repo of result.value.items) {
      if (!repo || repo.fork || repo.archived) continue;

      // Quality filters against fake-star / abandoned repos:
      // - pushed within the last 6 months
      // - stars-to-forks ratio sane (real projects have engaged users;
      //   star farms typically show forks << stars)
      const pushed = new Date(repo.pushed_at).getTime();
      if (now - pushed > 183 * 24 * 3600 * 1000) continue;
      if (repo.stargazers_count > 1000 && repo.forks_count < repo.stargazers_count * 0.005) continue;
      if (!isAgentTooling(repo)) continue;

      byId.set(repo.id, repo);
    }
  }

  const tools = [...byId.values()]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 20)
    .map(repo => ({
      id: `repo-${repo.id}`,
      name: repo.full_name,
      description: repo.description || 'No description available',
      url: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language || 'Unknown',
      topics: (repo.topics || []).slice(0, 6),
      category: categorizeTool(repo),
      pushedAt: repo.pushed_at,
      owner: {
        name: repo.owner?.login || 'unknown',
        avatarUrl: repo.owner?.avatar_url || '',
      },
    }));

  console.log(`    ✓ ${tools.length} top tools (${[...new Set(tools.map(t => t.category))].length} categories)`);
  return tools;
}

// ── Daily AI trending news summary ─────────────────────────────────────────

/** True if the brief is AI-related (used to pick items for the daily summary). */
function isAiRelated(brief) {
  const text = `${brief.title} ${brief.summary} ${brief.tags.join(' ')}`.toLowerCase();
  return /\bai\b|\bml\b|\bllm\b|\bgpt\b|machine learning|neural|transformer|diffusion|openai|anthropic|claude|gemini|copilot|agent|mcp|model context protocol/.test(text);
}

/** Build a one-per-day AI trending news summary from the fetched briefs.
 *  Each item keeps its source link so the digest can show it under the summary. */
function buildDailySummary(briefs) {
  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10); // YYYY-MM-DD
  const title = `AI Trending News — ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`;

  // AI-related briefs published within the last 24h, ranked by trending score
  const dayAgo = now.getTime() - 24 * 3600 * 1000;
  const candidates = briefs
    .filter(b => isAiRelated(b) && new Date(b.publishedAt).getTime() >= dayAgo)
    .sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));

  const items = candidates.slice(0, 5).map(b => ({
    headline: b.title,
    summary: b.summary.slice(0, 280),
    url: b.sourceUrl,
    source: b.tags[0] === 'hackernews' ? 'Hacker News'
      : b.tags[0] === 'devto' ? 'Dev.to'
      : b.tags[0] === 'github' ? 'GitHub'
      : b.tags[0] === 'arxiv' ? 'arXiv'
      : 'Web',
  }));

  return { date: dateKey, title, items };
}

/** Fetch an article page and extract its meta description (or first substantial
 *  paragraph) so the daily summary explains the story without a click-through.
 *  Hacker News discussion links are resolved to the linked article first. */
async function fetchArticleSummary(url) {
  if (!url || !/^https?:\/\//.test(url)) return null;

  let target = url;
  // news.ycombinator.com/item?id=X → resolve to the linked article
  const hnMatch = url.match(/^https?:\/\/news\.ycombinator\.com\/item\?id=(\d+)$/);
  if (hnMatch) {
    try {
      const res = await fetch(`${SOURCES.hackernewsItem}${hnMatch[1]}.json`, {
        headers: { 'User-Agent': 'Live-Dashboard-Bot/1.0' },
      });
      if (res.ok) {
        const story = await res.json();
        if (story?.url) target = story.url;
      }
    } catch {
      // Fall back to the discussion page itself
    }
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(target, {
      headers: {
        'User-Agent': 'Live-Dashboard-Bot/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
      redirect: 'follow',
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('html')) return null;
    const html = (await res.text()).slice(0, 500000); // cap at 500KB

    // <meta name="description"> / og:description — attribute order agnostic
    const m =
      html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i) ||
      html.match(/<meta[^>]+property=["']og:description["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*property=["']og:description["']/i);
    if (m) {
      const text = stripHtml(m[1]).slice(0, 500);
      if (text.length > 40) return text;
    }

    // Fallback: first substantial paragraph on the page
    const para = html.match(/<p[^>]*>([\s\S]{100,800}?)<\/p>/i);
    if (para) {
      const text = stripHtml(para[1]).slice(0, 500);
      if (text.length > 40) return text;
    }
    return null;
  } catch {
    return null;
  }
}

/** Replace thin (title-only) daily summary items with real article summaries
 *  fetched from the source page. Items that already carry a source summary
 *  (arXiv abstracts, repo descriptions) are left untouched. */
async function enrichDailySummary(dailySummary) {
  if (!dailySummary || !dailySummary.items?.length) return dailySummary;

  const enriched = await Promise.all(dailySummary.items.map(async item => {
    const isThin = !item.summary || item.summary.trim() === item.headline.trim();
    if (!isThin) return item;
    const article = await fetchArticleSummary(item.url);
    if (article) {
      console.log(`    📄 Enriched: ${item.headline.slice(0, 60)}`);
      return { ...item, summary: article };
    }
    return item;
  }));

  const count = enriched.filter(i => dailySummary.items.find(orig => orig.url === i.url && orig.summary !== i.summary)).length;
  console.log(`    ✓ ${count}/${dailySummary.items.length} summaries enriched from source articles`);
  return { ...dailySummary, items: enriched };
}

// ── AI usage news per field ─────────────────────────────────────────────────

/** Industry fields tracked on the digest, with keywords used to match briefs. */
const FIELDS = [
  { id: 'healthcare', label: 'Healthcare & Medicine', keywords: ['healthcare', 'medical', 'medicine', 'diagnosis', 'clinical', 'hospital', 'patient', 'drug discovery', 'radiology', 'biotech', 'genomic', 'health', 'therapy', 'vaccine', 'epidemiology', 'nursing', 'dental', 'mental health'] },
  { id: 'finance', label: 'Finance & Business', keywords: ['finance', 'financial', 'trading', 'banking', 'fintech', 'investment', 'stock market', 'fraud', 'insurance', 'accounting', 'loan', 'credit', 'payments', 'economics', 'market forecast', 'business intelligence', 'crm', 'sales', 'marketing', 'customer service', 'hr', 'hiring', 'recruitment'] },
  { id: 'education', label: 'Education', keywords: ['education', 'student', 'teaching', 'tutor', 'school', 'university', 'course', 'curriculum', 'homework', 'exam', 'learning platform', 'e-learning', 'classroom', 'academic', 'literacy', 'coding bootcamp', 'study'] },
  { id: 'gaming', label: 'Gaming & Entertainment', keywords: ['gaming', 'game', 'player', 'npc', 'entertainment', 'film', 'animation', 'streaming', 'esports', 'storytelling', 'gameplay', 'level design', 'character', 'music', 'art generation', 'video production', 'movie', 'creative writing'] },
  { id: 'science', label: 'Science & Research', keywords: ['science', 'research', 'physics', 'biology', 'chemistry', 'astronomy', 'climate', 'protein', 'genetics', 'simulation', 'discovery', 'materials', 'energy', 'environment', 'weather', 'space', 'particle', 'lab', 'scientific'] },
  { id: 'legal', label: 'Legal & Compliance', keywords: ['legal', 'law', 'lawyer', 'compliance', 'regulation', 'court', 'contract', 'litigation', 'policy', 'copyright', 'legislation', 'gdpr', 'privacy law', 'patent', 'trademark', 'governance', 'audit'] },
  { id: 'robotics', label: 'Robotics & Manufacturing', keywords: ['robot', 'robotics', 'manufacturing', 'factory', 'drone', 'industrial', 'autonomous vehicle', 'self-driving', 'hardware control', 'automation', 'iot', 'sensor', 'embedded', 'logistics', 'supply chain', 'agriculture', 'construction'] },
];

/** Pick the best-matching brief for each field: keyword hits dominate,
 *  AI-relatedness and trending score break ties. Briefs already used by the
 *  daily summary or by an earlier field are skipped so sections never repeat
 *  stories. Keywords match on word boundaries — substring matches like
 *  "law" inside "claw" are false positives. */
function buildFieldNews(briefs, dailySummary) {
  const usedUrls = new Set((dailySummary?.items || []).map(i => i.url));
  const items = [];

  for (const field of FIELDS) {
    // Word-boundary matchers, precompiled once per field
    const matchers = field.keywords.map(kw => ({
      kw,
      re: new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
    }));

    let best = null;
    let bestScore = -1;

    for (const brief of briefs) {
      if (usedUrls.has(brief.sourceUrl)) continue;
      // The story must actually be about AI being used in the field
      if (!isAiRelated(brief)) continue;
      const text = `${brief.title} ${brief.summary} ${brief.tags.join(' ')}`;
      // Per-field source tags (field-<id>) are an automatic match
      if (brief.tags.includes(`field-${field.id}`)) {
        const hits = 100;
        const score = hits + Math.min((brief.trendingScore || 0) / 10, 30);
        if (score > bestScore) {
          bestScore = score;
          best = brief;
        }
        continue;
      }
      const hits = matchers.filter(m => m.re.test(text)).length;
      if (hits === 0) continue;

      const score = hits * 100 + Math.min((brief.trendingScore || 0) / 10, 30);

      if (score > bestScore) {
        bestScore = score;
        best = brief;
      }
    }

    if (best) {
      usedUrls.add(best.sourceUrl); // never reuse the same story across fields
      items.push({
        field: field.id,
        label: field.label,
        headline: best.title,
        summary: best.summary.slice(0, 400),
        url: best.sourceUrl,
        source: best.tags[0] === 'hackernews' ? 'Hacker News'
          : best.tags[0] === 'devto' ? 'Dev.to'
          : best.tags[0] === 'github' ? 'GitHub'
          : best.tags[0] === 'arxiv' ? 'arXiv'
          : 'Web',
        publishedAt: best.publishedAt,
      });
    }
  }

  console.log(`    ✓ ${items.length}/${FIELDS.length} fields matched`);
  return items;
}

/** Fetch real article summaries for field items whose summary is thin. */
async function enrichFieldNews(fieldNews) {
  if (!fieldNews || !fieldNews.length) return fieldNews;

  const enriched = await Promise.all(fieldNews.map(async item => {
    const isThin = !item.summary || item.summary.trim() === item.headline.trim() || item.summary.trim().length < 60;
    if (!isThin) return item;
    const article = await fetchArticleSummary(item.url);
    if (article) {
      console.log(`    📄 Enriched [${item.field}]: ${item.headline.slice(0, 50)}`);
      return { ...item, summary: article };
    }
    return item;
  }));

  return enriched;
}

// ── Latest prompt-skill resources for the vibe coding guide ────────────────

async function fetchPromptResources() {
  console.log('📝 Fetching latest prompt-skill resources...');
  const githubHeaders = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};

  const result = await fetchWithRetry('github-prompt', SOURCES.githubPromptSearch, { headers: githubHeaders });
  if (!result || !result.items) {
    console.log('    ⚠️ No prompt resources fetched');
    return [];
  }

  const resources = result.items
    .filter(repo => !repo.fork && !repo.archived)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6)
    .map(repo => ({
      id: `prompt-${repo.id}`,
      name: repo.full_name,
      description: repo.description || 'No description available',
      url: repo.html_url,
      stars: repo.stargazers_count,
      pushedAt: repo.pushed_at,
    }));

  console.log(`    ✓ ${resources.length} prompt resources`);
  return resources;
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
  
  // Source-based categorization for homogeneous feeds
  if (source === 'arxiv') return 'Research Papers';
  if (source === 'github') return 'Open-Source & Dev';
  if (source === 'devto') return 'Developer Articles';
  // Hacker News items are heterogeneous — classify by content below,
  // falling back to Tech News at the end.
  
  if (tags.includes('paper') || tags.includes('research') || allText.includes('arxiv')) {
    return 'Research Papers';
  }
  if (allText.includes('security') || allText.includes('vulnerability') || allText.includes('exploit') ||
      allText.includes('breach') || allText.includes('cve') || allText.includes('rce')) {
    return 'Security';
  }
  // Word-boundary match: bare 'ai'/'ml' substrings appear in gmail/html/trail
  if (/\bai\b|\bml\b|\bllm\b|\bgpt\b|machine learning|neural|transformer|diffusion|openai|anthropic/.test(allText)) {
    return 'AI & Models';
  }
  if (tags.includes('github') || tags.includes('trending') || tags.includes('open-source') || 
      allText.includes('repository') || allText.includes('open source')) {
    return 'Open-Source & Dev';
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

function buildDashboardData(briefs, topTools = [], promptResources = []) {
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
      ? [...topBriefs].sort((a, b) => b.trendingScore - a.trendingScore)[Math.floor(topBriefs.length * 0.2)].trendingScore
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
    actionableTools: topBriefs.filter(b => b.category === 'Actionable Tools' || b.category === 'Developer Articles').length,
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
    topTools,
    ...(() => {
      const dailySummary = buildDailySummary(briefsWithTrending);
      return {
        dailySummary,
        // Match against the FULL categorized pool, not just the top-20 digest
        // selection — field stories often live outside the top picks
        fieldNews: buildFieldNews(categorized, dailySummary),
      };
    })(),
    promptResources,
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
    topTools: [],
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
  let topTools = [];
  let promptResources = [];

  // Read existing data first so a failed fetch can preserve prior values
  let existingData = null;
  try {
    const existingContent = fs.readFileSync(DATA_FILE, 'utf-8');
    existingData = JSON.parse(existingContent);
  } catch (error) {
    console.log('📄 No existing data.json found, creating new one');
  }

  try {
    // Fetch top tools independently — a failure here shouldn't kill the digest
    topTools = await fetchTopTools();
  } catch (error) {
    console.error('⚠️ Top tools fetch failed:', error.message);
  }
  // Rate-limited or failed fetch must not wipe previously good data
  if ((!topTools || topTools.length === 0) && existingData?.topTools?.length) {
    console.log(`♻️  Keeping ${existingData.topTools.length} existing top tools (fetch returned none)`);
    topTools = existingData.topTools;
  }

  try {
    promptResources = await fetchPromptResources();
  } catch (error) {
    console.error('⚠️ Prompt resources fetch failed:', error.message);
  }
  if ((!promptResources || promptResources.length === 0) && existingData?.promptResources?.length) {
    console.log(`♻️  Keeping ${existingData.promptResources.length} existing prompt resources (fetch returned none)`);
    promptResources = existingData.promptResources;
  }

  try {
    const allBriefs = await fetchAllSources();

    if (allBriefs.length > 0) {
      console.log(`📊 Total fetched: ${allBriefs.length} briefs`);
      newData = buildDashboardData(allBriefs, topTools, promptResources);
      // Fetch real article summaries for the daily digest card and the
      // AI-in-fields section so readers get the story without leaving the page
      newData.dailySummary = await enrichDailySummary(newData.dailySummary);
      newData.fieldNews = await enrichFieldNews(newData.fieldNews);
    } else {
      console.log('⚠️ No data fetched, using fallback');
      newData = { ...generateFallbackData(), topTools, promptResources };
    }
  } catch (error) {
    console.error('❌ Fetch failed:', error.message);
    newData = { ...generateFallbackData(), topTools, promptResources };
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
  console.log(`🛠️  Top tools: ${newData.topTools?.length || 0} repos`);
  console.log(`📰 Daily summary: ${newData.dailySummary?.items?.length || 0} items (${newData.dailySummary?.date || 'none'})`);
  console.log(`🏭 Field news: ${newData.fieldNews?.length || 0} fields`);
  console.log(`📝 Prompt resources: ${newData.promptResources?.length || 0} repos`);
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