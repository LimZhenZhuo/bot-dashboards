import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { TopToolsView } from './TopToolsView';
import type { TopTool } from '../types';

const mockTools: TopTool[] = [
  {
    id: 'repo-1',
    name: 'owner/mcp-server',
    description: 'A popular MCP server',
    url: 'https://github.com/owner/mcp-server',
    stars: 12000,
    forks: 900,
    language: 'TypeScript',
    topics: ['mcp', 'server'],
    category: 'MCP Server',
    pushedAt: '2026-12-20T10:00:00Z',
    owner: { name: 'owner', avatarUrl: '' },
  },
  {
    id: 'repo-2',
    name: 'owner/agent-skill',
    description: 'An agent skill for coding',
    url: 'https://github.com/owner/agent-skill',
    stars: 5000,
    forks: 300,
    language: 'Python',
    topics: ['skill', 'agent'],
    category: 'Agent Skill',
    pushedAt: '2026-12-21T10:00:00Z',
    owner: { name: 'owner', avatarUrl: '' },
  },
  {
    id: 'repo-3',
    name: 'owner/agent-framework',
    description: 'A framework for building agents',
    url: 'https://github.com/owner/agent-framework',
    stars: 8000,
    forks: 2000,
    language: 'Rust',
    topics: ['agent', 'framework'],
    category: 'Agent Tooling',
    pushedAt: '2026-12-19T10:00:00Z',
    owner: { name: 'owner', avatarUrl: '' },
  },
];

describe('TopToolsView', () => {
  it('renders the heading and all tools by default', () => {
    render(<TopToolsView tools={mockTools} />);
    expect(screen.getByRole('heading', { name: /top skills & mcp/i })).toBeInTheDocument();
    expect(screen.getByText('owner/mcp-server')).toBeInTheDocument();
    expect(screen.getByText('owner/agent-skill')).toBeInTheDocument();
    expect(screen.getByText('owner/agent-framework')).toBeInTheDocument();
  });

  it('shows category pills with counts', () => {
    render(<TopToolsView tools={mockTools} />);
    const allPill = screen.getByRole('button', { name: /all/i });
    expect(allPill).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mcp server/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /agent skill/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /agent tooling/i })).toBeInTheDocument();
  });

  it('filters by category when a pill is clicked', () => {
    render(<TopToolsView tools={mockTools} />);
    fireEvent.click(screen.getByRole('button', { name: /mcp server/i }));
    expect(screen.getByText('owner/mcp-server')).toBeInTheDocument();
    expect(screen.queryByText('owner/agent-skill')).not.toBeInTheDocument();
    expect(screen.queryByText('owner/agent-framework')).not.toBeInTheDocument();
  });

  it('filters by search query', () => {
    render(<TopToolsView tools={mockTools} />);
    const input = screen.getByPlaceholderText(/search tools, topics, languages/i);
    fireEvent.change(input, { target: { value: 'framework' } });
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('owner/agent-framework');
  });

  it('sorts by stars by default (descending)', () => {
    render(<TopToolsView tools={mockTools} />);
    const items = screen.getAllByRole('listitem');
    const first = within(items[0]).getByText(/owner\//);
    expect(first).toHaveTextContent('owner/mcp-server');
  });

  it('sorts by forks when selected', () => {
    render(<TopToolsView tools={mockTools} />);
    fireEvent.click(screen.getByRole('button', { name: /sort tools/i }));
    fireEvent.click(screen.getByRole('option', { name: /most forks/i }));
    const items = screen.getAllByRole('listitem');
    const first = within(items[0]).getByText(/owner\//);
    expect(first).toHaveTextContent('owner/agent-framework');
  });

  it('sorts by recently updated when selected', () => {
    render(<TopToolsView tools={mockTools} />);
    fireEvent.click(screen.getByRole('button', { name: /sort tools/i }));
    fireEvent.click(screen.getByRole('option', { name: /recently updated/i }));
    const items = screen.getAllByRole('listitem');
    const first = within(items[0]).getByText(/owner\//);
    expect(first).toHaveTextContent('owner/agent-skill');
  });

  it('shows kind badge on each tool', () => {
    render(<TopToolsView tools={mockTools} />);
    // Default sort is stars desc: mcp-server (12k), agent-framework (8k), agent-skill (5k)
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('MCP Server');
    expect(items[1]).toHaveTextContent('Agent Tooling');
    expect(items[2]).toHaveTextContent('Agent Skill');
  });

  it('shows empty state when no tools provided', () => {
    render(<TopToolsView tools={[]} />);
    expect(screen.getByText(/no tool data yet/i)).toBeInTheDocument();
  });

  it('shows no-match message when filters exclude everything', () => {
    render(<TopToolsView tools={mockTools} />);
    fireEvent.change(screen.getByPlaceholderText(/search tools, topics, languages/i), {
      target: { value: 'nonexistent-xyz' },
    });
    expect(screen.getByText(/no tools match your filters/i)).toBeInTheDocument();
  });
});
