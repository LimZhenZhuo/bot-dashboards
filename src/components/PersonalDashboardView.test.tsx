import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PersonalDashboardView } from './PersonalDashboardView';
import type { Brief, Stats, TopTool } from '../types';

const mockBriefs: Brief[] = [
  {
    id: 'b-1',
    title: 'Test Brief',
    category: 'AI & Models',
    summary: 'A test brief',
    tags: ['ai'],
    sourceUrl: 'https://example.com/1',
    publishedAt: '2026-12-20T10:00:00Z',
  },
];

const mockStats: Stats = {
  totalBriefs: 42,
  researchPapers: 10,
  openSourceReleases: 20,
  actionableTools: 12,
};

const mockTools: TopTool[] = [
  {
    id: 't-1',
    name: 'owner/tool',
    description: 'A tool',
    url: 'https://github.com/owner/tool',
    stars: 100,
    forks: 10,
    language: 'TypeScript',
    topics: ['mcp'],
    category: 'MCP Server',
    pushedAt: '2026-12-20T10:00:00Z',
    owner: { name: 'owner', avatarUrl: '' },
  },
];

function renderView() {
  return render(
    <PersonalDashboardView briefs={mockBriefs} stats={mockStats} topTools={mockTools} />
  );
}

describe('PersonalDashboardView', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(fetch).mockReset();
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        login: 'LimZhenZhuo',
        name: 'JoeLim',
        avatar_url: 'https://example.com/avatar.png',
        bio: 'Test bio',
        public_repos: 12,
        followers: 34,
        following: 5,
        html_url: 'https://github.com/LimZhenZhuo',
      }),
    } as Response);
  });

  it('renders the greeting with the profile name', () => {
    renderView();
    expect(screen.getByText('JoeLim')).toBeInTheDocument();
    expect(screen.getByText('Developer & AI Builder')).toBeInTheDocument();
  });

  it('renders a live clock and date', () => {
    renderView();
    // The clock <time> element updates every second; just assert it exists with a datetime attr
    const time = document.querySelector('time[datetime]');
    expect(time).not.toBeNull();
  });

  it('renders dashboard summary tiles', () => {
    renderView();
    expect(screen.getByText('Briefs tracked')).toBeInTheDocument();
    expect(screen.getByText('Tools tracked')).toBeInTheDocument();
    expect(screen.getByText('Learnings logged')).toBeInTheDocument();
  });

  it('shows summary numbers from props', () => {
    renderView();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('shows the empty state and adds a learning', async () => {
    renderView();
    expect(screen.getByText(/Nothing logged yet/i)).toBeInTheDocument();

    const input = screen.getByLabelText('Log something you learned');
    fireEvent.change(input, { target: { value: 'Learned vitest today' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(screen.getByText('Learned vitest today')).toBeInTheDocument());
    expect(screen.queryByText(/Nothing logged yet/i)).not.toBeInTheDocument();
  });

  it('removes a learning', async () => {
    renderView();
    const input = screen.getByLabelText('Log something you learned');
    fireEvent.change(input, { target: { value: 'temp learning' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(screen.getByText('temp learning')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Remove learning: temp learning' }));
    await waitFor(() => expect(screen.queryByText('temp learning')).not.toBeInTheDocument());
  });

  it('renders quick links from the profile config', () => {
    renderView();
    const githubLink = screen.getByRole('link', { name: /github/i });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/LimZhenZhuo');
  });

  it('renders GitHub stats once loaded', async () => {
    renderView();
    await waitFor(() => expect(screen.getByText('JoeLim')).toBeInTheDocument());
    expect(screen.getByText('Repos')).toBeInTheDocument();
    expect(screen.getByText('Followers')).toBeInTheDocument();
    expect(screen.getByText('Following')).toBeInTheDocument();
  });

  it('shows a fallback link when the GitHub API fails', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: false, status: 404 } as Response);
    renderView();
    await waitFor(() =>
      expect(screen.getByText('GitHub stats unavailable right now.')).toBeInTheDocument()
    );
    expect(screen.getByRole('link', { name: 'View profile on GitHub' })).toBeInTheDocument();
  });
});
