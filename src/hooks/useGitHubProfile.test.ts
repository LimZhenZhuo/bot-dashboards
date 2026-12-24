import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useGitHubProfile } from './useGitHubProfile';

const mockUser = {
  login: 'LimZhenZhuo',
  name: 'JoeLim',
  avatar_url: 'https://example.com/avatar.png',
  bio: 'Test bio',
  public_repos: 12,
  followers: 34,
  following: 5,
  html_url: 'https://github.com/LimZhenZhuo',
};

describe('useGitHubProfile', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.mocked(fetch).mockReset();
  });

  it('fetches and exposes the profile', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockUser),
    } as Response);

    const { result } = renderHook(() => useGitHubProfile('LimZhenZhuo'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(false);
    expect(result.current.profile).toEqual({
      login: 'LimZhenZhuo',
      name: 'JoeLim',
      avatarUrl: 'https://example.com/avatar.png',
      bio: 'Test bio',
      publicRepos: 12,
      followers: 34,
      following: 5,
      htmlUrl: 'https://github.com/LimZhenZhuo',
    });
    expect(fetch).toHaveBeenCalledWith('https://api.github.com/users/LimZhenZhuo');
  });

  it('sets error on API failure', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 404,
    } as Response);

    const { result } = renderHook(() => useGitHubProfile('LimZhenZhuo'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(true);
    expect(result.current.profile).toBeNull();
  });

  it('sets error on network rejection', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useGitHubProfile('LimZhenZhuo'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(true);
  });

  it('serves a fresh cache without fetching', async () => {
    const cached = {
      profile: {
        login: 'LimZhenZhuo',
        name: 'JoeLim',
        avatarUrl: 'https://example.com/avatar.png',
        bio: null,
        publicRepos: 1,
        followers: 2,
        following: 3,
        htmlUrl: 'https://github.com/LimZhenZhuo',
      },
      fetchedAt: Date.now(),
    };
    window.localStorage.setItem('live-dashboard-github-profile', JSON.stringify(cached));

    const { result } = renderHook(() => useGitHubProfile('LimZhenZhuo'));

    // Cached profile is available immediately, no loading state, no fetch
    expect(result.current.loading).toBe(false);
    expect(result.current.profile?.name).toBe('JoeLim');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('refetches when the cache is stale', async () => {
    const stale = {
      profile: {
        login: 'LimZhenZhuo',
        name: 'Old Name',
        avatarUrl: 'https://example.com/old.png',
        bio: null,
        publicRepos: 1,
        followers: 2,
        following: 3,
        htmlUrl: 'https://github.com/LimZhenZhuo',
      },
      fetchedAt: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago > 1h TTL
    };
    window.localStorage.setItem('live-dashboard-github-profile', JSON.stringify(stale));
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockUser),
    } as Response);

    const { result } = renderHook(() => useGitHubProfile('LimZhenZhuo'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetch).toHaveBeenCalled();
    expect(result.current.profile?.name).toBe('JoeLim');
  });

  it('ignores cache belonging to a different user', async () => {
    const cached = {
      profile: {
        login: 'someone-else',
        name: 'Someone Else',
        avatarUrl: 'https://example.com/other.png',
        bio: null,
        publicRepos: 1,
        followers: 2,
        following: 3,
        htmlUrl: 'https://github.com/someone-else',
      },
      fetchedAt: Date.now(),
    };
    window.localStorage.setItem('live-dashboard-github-profile', JSON.stringify(cached));
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockUser),
    } as Response);

    const { result } = renderHook(() => useGitHubProfile('LimZhenZhuo'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.profile?.login).toBe('LimZhenZhuo');
  });
});
