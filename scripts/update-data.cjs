/**
 * Data Update Script for Live Dashboards
 * 
 * This script fetches data from various sources and updates public/data.json
 * Customize the fetchSources() function to add your own data sources.
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'public', 'data.json');

// Example sources - replace with your actual data sources
const SOURCES = {
  // Example: Hacker News API
  // hackernews: 'https://hacker-news.firebaseio.com/v0/topstories.json',
  
  // Example: GitHub Trending
  // githubTrending: 'https://ghapi.huchen.dev/repositories?since=daily',
  
  // Example: arXiv RSS
  // arxiv: 'http://export.arxiv.org/rss/cs.AI',
  
  // Example: Custom API
  // customApi: 'https://your-api.com/latest-briefs',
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
    
    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch from ${name}:`, error.message);
    return null;
  }
}

function transformToBriefs(rawData, sourceName) {
  // Transform raw data from various sources into our Brief format
  // This is a template - customize based on your actual data sources
  return [];
}

function generateSampleData() {
  // Fallback sample data - replace with your actual data generation logic
  const now = new Date();
  const briefs = [
    {
      id: `brief-${Date.now()}-1`,
      title: 'New AI Model Breakthrough Announced',
      category: 'AI & Models',
      summary: 'Researchers have announced a significant breakthrough in AI model efficiency, reducing compute requirements by 50% while maintaining performance.',
      tags: ['AI', 'breakthrough', 'efficiency', 'research'],
      sourceUrl: 'https://example.com/ai-breakthrough',
      publishedAt: new Date(now.getTime() - 3600000).toISOString(),
    },
    {
      id: `brief-${Date.now()}-2`,
      title: 'Open Source Framework Reaches v2.0',
      category: 'Open-Source & Dev',
      summary: 'Popular development framework releases version 2.0 with improved TypeScript support, better performance, and new developer tools.',
      tags: ['open-source', 'framework', 'typescript', 'release'],
      sourceUrl: 'https://example.com/framework-v2',
      publishedAt: new Date(now.getTime() - 7200000).toISOString(),
    },
    {
      id: `brief-${Date.now()}-3`,
      title: 'Research Paper: Novel Approach to LLM Alignment',
      category: 'Research Papers',
      summary: 'New paper proposes a constitutional AI approach that significantly reduces harmful outputs while preserving model capabilities.',
      tags: ['research', 'LLM', 'alignment', 'safety'],
      sourceUrl: 'https://arxiv.org/abs/2024.xxxxx',
      publishedAt: new Date(now.getTime() - 10800000).toISOString(),
    },
  ];

  const categories = [
    'AI & Models',
    'Research Papers',
    'Open-Source & Dev',
    'Benchmarks & Infra',
    'Actionable Tools',
  ];

  const stats = {
    totalBriefs: briefs.length,
    researchPapers: briefs.filter(b => b.category === 'Research Papers').length,
    openSourceReleases: briefs.filter(b => b.category === 'Open-Source & Dev').length,
    actionableTools: briefs.filter(b => b.category === 'Actionable Tools').length,
  };

  const categoryCounts = categories.reduce((acc, cat) => {
    acc[cat.toLowerCase().replace(/ & /g, '-').replace(/\s+/g, '-')] = 
      briefs.filter(b => b.category === cat).length;
    return acc;
  }, {});

  return {
    meta: {
      version: '1.0',
      lastUpdated: now.toISOString(),
      source: 'Auto-Updated by Bot',
      schemaVersion: '1.0',
    },
    stats,
    featured: {
      ...briefs[0],
      whyItMatters: 'This breakthrough could democratize AI development by making powerful models accessible to more researchers and developers.',
      tags: [...briefs[0].tags, 'featured'],
    },
    briefs: briefs.slice(1),
    categories: [
      { id: 'all', label: 'All', count: briefs.length },
      { id: 'ai-models', label: 'AI & Models', count: categoryCounts['ai-models'] || 0 },
      { id: 'research-papers', label: 'Research Papers', count: categoryCounts['research-papers'] || 0 },
      { id: 'open-source', label: 'Open-Source & Dev', count: categoryCounts['open-source-dev'] || 0 },
      { id: 'benchmarks', label: 'Benchmarks & Infra', count: categoryCounts['benchmarks-infra'] || 0 },
    ],
  };
}

async function main() {
  console.log('🤖 Live Dashboard Bot - Starting data update...');
  
  let newData;
  
  // Try to fetch from configured sources
  // const fetchedData = await fetchFromSources();
  // if (fetchedData && fetchedData.briefs.length > 0) {
  //   newData = fetchedData;
  // } else {
    console.log('📝 Using sample data (configure sources in scripts/update-data.js)');
    newData = generateSampleData();
  // }
  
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
  console.log(`📊 Stats: ${newData.stats.totalBriefs} briefs, ${newData.stats.researchPapers} papers, ${newData.stats.openSourceReleases} OSS releases, ${newData.stats.actionableTools} tools`);
}

main().catch(error => {
  console.error('❌ Update failed:', error);
  process.exit(1);
});