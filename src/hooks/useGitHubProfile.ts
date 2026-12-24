import { useState, useEffect } from 'react';

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  htmlUrl: string;
}

/** Raw shape of GET https://api.github.com/users/:username */
interface GitHubUserResponse {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

interface CachedProfile {
  profile: GitHubProfile;
  fetchedAt: number;
}

const CACHE_KEY = 'live-dashboard-github-profile';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function readCache(username: string): GitHubProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedProfile = JSON.parse(raw);
    if (!cached?.profile || cached.profile.login.toLowerCase() !== username.toLowerCase()) return null;
    if (Date.now() - cached.fetchedAt > CACHE_TTL_MS) return null;
    return cached.profile;
  } catch {
    return null;
  }
}

function writeCache(profile: GitHubProfile) {
  try {
    const cached: CachedProfile = { profile, fetchedAt: Date.now() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Fetches public GitHub profile stats for a username from the GitHub REST API
 * (no token needed). Responses are cached in localStorage for one hour so
 * repeat visits don't burn the unauthenticated rate limit.
 */
export function useGitHubProfile(username: string) {
  const [profile, setProfile] = useState<GitHubProfile | null>(() => readCache(username));
  const [loading, setLoading] = useState(() => readCache(username) === null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!username) return;
    // Fresh cache was already loaded via the state initializer
    if (readCache(username)) return;

    let cancelled = false;
    fetch(`https://api.github.com/users/${username}`)
      .then(res => {
        if (!res.ok) throw new Error(`GitHub API responded with ${res.status}`);
        return res.json() as Promise<GitHubUserResponse>;
      })
      .then(data => {
        if (cancelled) return;
        const parsed: GitHubProfile = {
          login: data.login,
          name: data.name,
          avatarUrl: data.avatar_url,
          bio: data.bio,
          publicRepos: data.public_repos,
          followers: data.followers,
          following: data.following,
          htmlUrl: data.html_url,
        };
        writeCache(parsed);
        setProfile(parsed);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  return { profile, loading, error };
}
