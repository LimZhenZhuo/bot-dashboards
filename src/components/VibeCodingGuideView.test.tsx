import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { VibeCodingGuideView } from './VibeCodingGuideView';
import { VIBE_GUIDE_SECTIONS } from '../data/vibeCodingGuide';

describe('VibeCodingGuideView', () => {
  it('renders the heading', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getByRole('heading', { name: /how to vibecoding/i })).toBeInTheDocument();
  });

  it('renders all five guide sections', () => {
    render(<VibeCodingGuideView />);
    for (const section of VIBE_GUIDE_SECTIONS) {
      const escaped = section.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      expect(screen.getByRole('heading', { name: new RegExp(escaped, 'i') })).toBeInTheDocument();
    }
  });

  it('renders the prep checklist steps', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getByText('Commit or stash your current work')).toBeInTheDocument();
    expect(screen.getByText('Write a one-paragraph goal')).toBeInTheDocument();
  });

  it('renders copy-paste prompt templates', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getByText('Feature request')).toBeInTheDocument();
    expect(screen.getByText('Bug report')).toBeInTheDocument();
    expect(screen.getByText('Refactor request')).toBeInTheDocument();
    expect(screen.getByText('Review & verify')).toBeInTheDocument();
  });

  it('shows prompt template content', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getAllByText(/Definition of done/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Investigate the root cause first/i)).toBeInTheDocument();
  });

  it('renders verification checklist', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getByText('Read the diff, not the files')).toBeInTheDocument();
    expect(screen.getByText('Check for invented APIs')).toBeInTheDocument();
  });

  it('renders pitfalls section', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getByText('Accepting code you do not understand')).toBeInTheDocument();
    expect(screen.getByText('Trusting confident output')).toBeInTheDocument();
  });

  it('includes current best practices in the guide content', () => {
    render(<VibeCodingGuideView />);
    // Prep: AGENTS.md project instructions are now standard
    expect(screen.getByText('Add an AGENTS.md to your repo')).toBeInTheDocument();
    // Verify: context rot + fresh-eyes review
    expect(screen.getByText('Watch for context rot in long sessions')).toBeInTheDocument();
    expect(screen.getByText('Use a fresh set of eyes for review')).toBeInTheDocument();
    // Pitfalls: prompt injection awareness
    expect(screen.getByText('Ignoring prompt injection from external content')).toBeInTheDocument();
    // Tools: skills + git worktrees
    expect(screen.getByText('Install agent skills for your workflows')).toBeInTheDocument();
    expect(screen.getByText('Isolate risky work in a git worktree')).toBeInTheDocument();
  });

  it('includes a security review prompt template', () => {
    render(<VibeCodingGuideView />);
    expect(screen.getByText('Security review')).toBeInTheDocument();
    expect(screen.getByText(/The change touches auth, input handling/i)).toBeInTheDocument();
  });

  it('has copy buttons for prompt templates', () => {
    render(<VibeCodingGuideView />);
    const copyButtons = screen.getAllByRole('button', { name: /copy feature request/i });
    expect(copyButtons.length).toBeGreaterThan(0);
  });

  it('copies prompt to clipboard when copy button clicked', () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<VibeCodingGuideView />);
    fireEvent.click(screen.getByRole('button', { name: /copy feature request/i }));
    expect(writeText).toHaveBeenCalled();
    const copiedArg = writeText.mock.calls[0][0] as string;
    expect(copiedArg).toContain('Implement [FEATURE]');
  });

  it('renders auto-updated prompt resources when provided', () => {
    render(
      <VibeCodingGuideView
        promptResources={[
          {
            id: 'prompt-1',
            name: 'f/prompts.chat',
            description: 'Community prompt collection',
            url: 'https://github.com/f/prompts.chat',
            stars: 180612,
            pushedAt: '2026-12-20T10:00:00Z',
          },
        ]}
      />
    );
    expect(screen.getByRole('heading', { name: /latest prompt skills/i })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /f\/prompts\.chat/i });
    expect(link).toHaveAttribute('href', 'https://github.com/f/prompts.chat');
    expect(screen.getByText('180,612')).toBeInTheDocument();
  });

  it('hides the prompt resources section when none are provided', () => {
    render(<VibeCodingGuideView />);
    expect(screen.queryByRole('heading', { name: /latest prompt skills/i })).not.toBeInTheDocument();
  });
});
