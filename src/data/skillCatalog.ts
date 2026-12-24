/**
 * Curated catalog mapping technologies to recommended agent skills & MCP servers.
 *
 * Every entry links to a real GitHub repository. Star counts are approximate
 * snapshots (updated occasionally by hand) — the live count is on the repo page.
 */

export interface CatalogTool {
  name: string;
  repo: string;
  url: string;
  kind: 'MCP Server' | 'Agent Skill';
  description: string;
  install?: string;
}

export interface CatalogEntry {
  /** Primary technology name, e.g. "Godot" */
  tech: string;
  /** Alternative search terms users might type */
  aliases: string[];
  /** Short blurb on what the AI tooling does for this tech */
  summary: string;
  /** Skills/MCP servers to install BEFORE starting a project with this tech */
  prerequisites?: CatalogTool[];
  tools: CatalogTool[];
}

export const SKILL_CATALOG: CatalogEntry[] = [
  {
    tech: 'Godot',
    aliases: ['godot engine', 'gdscript', 'game dev', 'gamedev', 'game development'],
    summary:
      'MCP servers that let AI agents drive the Godot editor — create scenes, write GDScript, run the project, and read debug output.',
    prerequisites: [
      {
        name: 'godot-mcp',
        repo: 'Coding-Solo/godot-mcp',
        url: 'https://github.com/Coding-Solo/godot-mcp',
        kind: 'MCP Server',
        description:
          'Install first — the core bridge between your AI agent and the Godot editor. Without it, the agent cannot see or run your project.',
        install: 'uvx godot-mcp',
      },
      {
        name: 'Godot 4.3+ with .NET or Python support',
        repo: 'godotengine/godot',
        url: 'https://github.com/godotengine/godot',
        kind: 'Agent Skill',
        description:
          'The engine itself — the MCP server launches and controls this editor, so install Godot before wiring up any AI tooling.',
      },
    ],
    tools: [
      {
        name: 'godot-mcp',
        repo: 'Coding-Solo/godot-mcp',
        url: 'https://github.com/Coding-Solo/godot-mcp',
        kind: 'MCP Server',
        description:
          'MCP server for interfacing with the Godot game engine. Provides tools for launching the editor, running projects, capturing screenshots, and managing scenes.',
        install: 'uvx godot-mcp',
      },
      {
        name: 'godot-ai',
        repo: 'hi-godot/godot-ai',
        url: 'https://github.com/hi-godot/godot-ai',
        kind: 'MCP Server',
        description:
          'Production-grade MCP server and AI tools for the Godot engine. Snap to install, no extra dependencies.',
        install: 'snap install godot-ai',
      },
      {
        name: 'Godot-MCP-Native',
        repo: 'yurineko73/Godot-MCP-Native',
        url: 'https://github.com/yurineko73/Godot-MCP-Native',
        kind: 'MCP Server',
        description:
          'Godot-native MCP plugin — implements the MCP server inside the engine as a GDExtension. No Python or Node install needed; works out of the box.',
      },
      {
        name: 'godot-mcp-pro',
        repo: 'youichi-uda/godot-mcp-pro',
        url: 'https://github.com/youichi-uda/godot-mcp-pro',
        kind: 'MCP Server',
        description:
          'Lets your AI assistant work inside the Godot 4 editor: build scenes, write scripts, run and play the game, and read errors back.',
      },
      {
        name: 'awesome-gamedev-agent-skills',
        repo: 'gamedev-skills/awesome-gamedev-agent-skills',
        url: 'https://github.com/gamedev-skills/awesome-gamedev-agent-skills',
        kind: 'Agent Skill',
        description:
          '82 game development agent skills for Claude Code, Codex, Cursor and more — includes Godot workflows.',
      },
      {
        name: 'godogen',
        repo: 'htdt/godogen',
        url: 'https://github.com/htdt/godogen',
        kind: 'Agent Skill',
        description:
          'Skills for Claude Code, Codex and Antigravity to build games and anything else a game engine can do.',
      },
    ],
  },
  {
    tech: 'Blender',
    aliases: ['3d', '3d modeling', 'modeling', 'rendering', 'animation'],
    summary:
      'MCP servers and skills that let AI agents control Blender — modeling, rigging, materials, and rendering from chat.',
    prerequisites: [
      {
        name: 'blender-mcp',
        repo: 'ahujasid/blender-mcp',
        url: 'https://github.com/ahujasid/blender-mcp',
        kind: 'MCP Server',
        description:
          'Install first — connects Blender to your AI client via the Blender socket addon. Enable the addon in Blender preferences after installing.',
        install: 'uvx blender-mcp',
      },
      {
        name: 'Blender 3.0+',
        repo: 'blender/blender',
        url: 'https://github.com/blender/blender',
        kind: 'Agent Skill',
        description:
          'Blender itself must be installed and running with the MCP addon enabled before the agent can drive it.',
      },
    ],
    tools: [
      {
        name: 'blender-mcp',
        repo: 'ahujasid/blender-mcp',
        url: 'https://github.com/ahujasid/blender-mcp',
        kind: 'MCP Server',
        description:
          'MCP server connecting Blender to Claude (or any MCP client) through the Blender socket. Scene creation, object manipulation, and query tools.',
        install: 'uvx blender-mcp',
      },
      {
        name: 'blender-skills',
        repo: 'EL4CTEO/blender-skills',
        url: 'https://github.com/EL4CTEO/blender-skills',
        kind: 'Agent Skill',
        description:
          'Professional Blender 5.3 workflows as agent skills for Claude Code, Codex, Gemini CLI, Copilot and more.',
      },
    ],
  },
  {
    tech: 'PostgreSQL',
    aliases: ['postgres', 'database', 'sql', 'db'],
    summary:
      'MCP servers that give AI assistants safe, configurable access to your Postgres — queries, schema inspection, and performance analysis.',
    prerequisites: [
      {
        name: 'postgres-mcp',
        repo: 'crystaldba/postgres-mcp',
        url: 'https://github.com/crystaldba/postgres-mcp',
        kind: 'MCP Server',
        description:
          'Install first — the DBA-level bridge to your database. Configure read-only vs restricted/unrestricted access modes before connecting.',
        install: 'docker run crystaldba/postgres-mcp',
      },
      {
        name: 'A running PostgreSQL instance',
        repo: 'postgres/postgres',
        url: 'https://github.com/postgres/postgres',
        kind: 'Agent Skill',
        description:
          'The database itself — the MCP server needs a reachable connection string (local or Docker) before the agent can query anything.',
      },
    ],
    tools: [
      {
        name: 'postgres-mcp',
        repo: 'crystaldba/postgres-mcp',
        url: 'https://github.com/crystaldba/postgres-mcp',
        kind: 'MCP Server',
        description:
          'Postgres MCP Pro: configurable read/write access and performance analysis for your Postgres database.',
        install: 'docker run crystaldba/postgres-mcp',
      },
      {
        name: 'MCP-PostgreSQL-Ops',
        repo: 'call518/MCP-PostgreSQL-Ops',
        url: 'https://github.com/call518/MCP-PostgreSQL-Ops',
        kind: 'MCP Server',
        description:
          '30+ tools giving AI assistants full PostgreSQL DBA superpowers — performance analysis, backups, and maintenance.',
      },
    ],
  },
  {
    tech: 'Browser Automation',
    aliases: ['browser', 'puppeteer', 'playwright', 'selenium', 'scraping', 'web automation'],
    summary:
      'MCP servers that let AI agents drive a real browser — navigate, click, fill forms, screenshot, and scrape.',
    prerequisites: [
      {
        name: 'Playwright MCP',
        repo: 'microsoft/playwright-mcp',
        url: 'https://github.com/microsoft/playwright-mcp',
        kind: 'MCP Server',
        description:
          'Install first — Microsoft\'s reference browser automation server. It downloads and manages its own browser binaries on first run.',
        install: 'npx @playwright/mcp@latest',
      },
      {
        name: 'Node.js 18+',
        repo: 'nodejs/node',
        url: 'https://github.com/nodejs/node',
        kind: 'Agent Skill',
        description:
          'Required runtime — npx launches the MCP server, and the server needs a modern Node LTS to drive the browser.',
      },
    ],
    tools: [
      {
        name: 'Playwright MCP',
        repo: 'microsoft/playwright-mcp',
        url: 'https://github.com/microsoft/playwright-mcp',
        kind: 'MCP Server',
        description:
          'Microsoft\'s Playwright MCP — drive a real browser with accessibility-tree-based automation for AI agents.',
        install: 'npx @playwright/mcp@latest',
      },
      {
        name: 'firecrawl-mcp-server',
        repo: 'firecrawl/firecrawl-mcp-server',
        url: 'https://github.com/firecrawl/firecrawl-mcp-server',
        kind: 'MCP Server',
        description:
          'Firecrawl MCP server — clean web scraping, crawling, and structured extraction for LLMs.',
      },
    ],
  },
  {
    tech: 'Figma',
    aliases: ['design', 'ui design', 'ux', 'prototype'],
    summary: 'MCP servers that connect AI agents to Figma — read designs, extract tokens, and generate code from frames.',
    prerequisites: [
      {
        name: 'Figma MCP (official)',
        repo: 'figma-developer-mcp/figma-mcp',
        url: 'https://github.com/figma-developer-mcp/figma-mcp',
        kind: 'MCP Server',
        description:
          'Install first — requires a Figma personal access token generated from your Figma account settings.',
        install: 'npx figma-developer-mcp --figma-api-key=YOUR_KEY',
      },
      {
        name: 'Figma account + access token',
        repo: 'figma',
        url: 'https://www.figma.com',
        kind: 'Agent Skill',
        description:
          'Generate a personal access token in Figma (Settings → Security → Personal access tokens) — the MCP server cannot read designs without it.',
      },
    ],
    tools: [
      {
        name: 'Figma MCP (official)',
        repo: 'figma-developer-mcp/figma-mcp',
        url: 'https://github.com/figma-developer-mcp/figma-mcp',
        kind: 'MCP Server',
        description:
          'Official Figma MCP server — lets AI agents read design files, extract styles and variables, and generate code from designs.',
        install: 'npx figma-developer-mcp --figma-api-key=YOUR_KEY',
      },
    ],
  },
  {
    tech: 'GitHub',
    aliases: ['git', 'pull request', 'pr', 'issues', 'code review'],
    summary:
      'MCP servers that give AI agents full GitHub access — issues, PRs, code review, actions, and repository management.',
    prerequisites: [
      {
        name: 'github-mcp-server',
        repo: 'github/github-mcp-server',
        url: 'https://github.com/github/github-mcp-server',
        kind: 'MCP Server',
        description:
          'Install first — GitHub\'s official server. Requires a GitHub personal access token (fine-grained or classic) with the scopes your agent needs.',
        install: 'docker run ghcr.io/github/github-mcp-server',
      },
      {
        name: 'GitHub personal access token',
        repo: 'github',
        url: 'https://github.com/settings/tokens',
        kind: 'Agent Skill',
        description:
          'Create a token at github.com/settings/tokens — grant only the permissions the agent needs (e.g. repo read, issues write). Never commit the token.',
      },
    ],
    tools: [
      {
        name: 'github-mcp-server',
        repo: 'github/github-mcp-server',
        url: 'https://github.com/github/github-mcp-server',
        kind: 'MCP Server',
        description:
          'GitHub\'s official MCP server — issues, pull requests, code review, actions, and repository management for AI agents.',
        install: 'docker run ghcr.io/github/github-mcp-server',
      },
    ],
  },
  {
    tech: 'Unity',
    aliases: ['unity3d', 'c# game', 'game engine'],
    summary: 'MCP servers that bridge AI assistants and the Unity editor — asset management, scene control, and play mode.',
    prerequisites: [
      {
        name: 'unity-mcp',
        repo: 'CoplayDev/unity-mcp',
        url: 'https://github.com/CoplayDev/unity-mcp',
        kind: 'MCP Server',
        description:
          'Install first — the bridge between your AI assistant and the Unity Editor. Install the Unity package and run the server before connecting.',
      },
      {
        name: 'Unity Editor 2021.3+',
        repo: 'Unity-Technologies',
        url: 'https://unity.com/download',
        kind: 'Agent Skill',
        description:
          'The editor itself — open your project in Unity with the MCP package installed so the server has something to control.',
      },
    ],
    tools: [
      {
        name: 'unity-mcp',
        repo: 'CoplayDev/unity-mcp',
        url: 'https://github.com/CoplayDev/unity-mcp',
        kind: 'MCP Server',
        description:
          'Unity MCP acts as a bridge between AI assistants and your Unity Editor. Give your LLM tools to manage assets, scenes, and scripts.',
      },
    ],
  },
  {
    tech: 'Web Search',
    aliases: ['search', 'google', 'brave', 'tavily', 'perplexity', 'research'],
    summary: 'MCP servers that give AI agents live web search — grounding answers in current sources.',
    prerequisites: [
      {
        name: 'Brave Search MCP',
        repo: 'modelcontextprotocol/servers',
        url: 'https://github.com/modelcontextprotocol/servers/tree/main/src/brave-search',
        kind: 'MCP Server',
        description:
          'Install first — the reference search server. Requires a Brave Search API key (free tier available).',
        install: 'npx @modelcontextprotocol/server-brave-search',
      },
      {
        name: 'Brave Search API key',
        repo: 'brave',
        url: 'https://brave.com/search/api/',
        kind: 'Agent Skill',
        description:
          'Sign up at brave.com/search/api for a free API key — the MCP server rejects requests without it.',
      },
    ],
    tools: [
      {
        name: 'Brave Search MCP',
        repo: 'modelcontextprotocol/servers',
        url: 'https://github.com/modelcontextprotocol/servers/tree/main/src/brave-search',
        kind: 'MCP Server',
        description:
          'Reference Brave Search MCP server — web and local search with rate limiting.',
        install: 'npx @modelcontextprotocol/server-brave-search',
      },
      {
        name: 'Tavily MCP',
        repo: 'tavily-ai/tavily-mcp',
        url: 'https://github.com/tavily-ai/tavily-mcp',
        kind: 'MCP Server',
        description:
          'Tavily search MCP — optimized for LLM/RAG web search with clean, structured results.',
      },
    ],
  },
];

/** Search the catalog by tech name or alias. Returns entries ranked by match quality. */
export function searchCatalog(query: string): CatalogEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored: { entry: CatalogEntry; score: number }[] = [];
  for (const entry of SKILL_CATALOG) {
    const tech = entry.tech.toLowerCase();
    let score = 0;

    if (tech === q) score = 100;
    else if (tech.startsWith(q)) score = 80;
    else if (tech.includes(q)) score = 60;
    else if (entry.aliases.some(a => a === q)) score = 90;
    else if (entry.aliases.some(a => a.startsWith(q))) score = 70;
    else if (entry.aliases.some(a => a.includes(q))) score = 50;
    else if (entry.tools.some(t => t.name.toLowerCase().includes(q) || t.repo.toLowerCase().includes(q))) score = 40;
    else if (entry.summary.toLowerCase().includes(q)) score = 30;

    if (score > 0) scored.push({ entry, score });
  }

  return scored.sort((a, b) => b.score - a.score).map(s => s.entry);
}
