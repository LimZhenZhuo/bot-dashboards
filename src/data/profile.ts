/**
 * Personal dashboard configuration.
 *
 * Edit this file to change what appears on your personal home view —
 * your name, role, bio, GitHub username, and quick links.
 */

export interface QuickLink {
  label: string;
  url: string;
  description: string;
}

export interface Profile {
  displayName: string;
  role: string;
  bio: string;
  githubUsername: string;
  quickLinks: QuickLink[];
}

export const PROFILE: Profile = {
  displayName: 'JoeLim',
  role: 'Developer & AI Builder',
  bio: 'Vibe-coding dashboards and exploring the AI agent ecosystem.',
  githubUsername: 'LimZhenZhuo',
  quickLinks: [
    { label: 'GitHub', url: 'https://github.com/LimZhenZhuo', description: 'My repositories' },
    { label: 'bot-dashboards', url: 'https://github.com/LimZhenZhuo/bot-dashboards', description: 'This dashboard project' },
    { label: 'Live Site', url: 'https://limzhenzhuo.github.io/bot-dashboards/', description: 'The deployed dashboard' },
  ],
};
