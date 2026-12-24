import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SkillFinderView } from './SkillFinderView';
import { searchCatalog, SKILL_CATALOG } from '../data/skillCatalog';

describe('searchCatalog', () => {
  it('finds Godot by exact tech name', () => {
    const results = searchCatalog('godot');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].tech).toBe('Godot');
  });

  it('finds Godot by alias', () => {
    const results = searchCatalog('game dev');
    expect(results.some(r => r.tech === 'Godot')).toBe(true);
  });

  it('is case-insensitive', () => {
    expect(searchCatalog('GODOT')[0].tech).toBe('Godot');
  });

  it('ranks exact match above partial match', () => {
    const results = searchCatalog('godot');
    expect(results[0].tech).toBe('Godot');
  });

  it('matches tool names inside entries', () => {
    const results = searchCatalog('blender-mcp');
    expect(results.some(r => r.tech === 'Blender')).toBe(true);
  });

  it('returns empty for no match', () => {
    expect(searchCatalog('xyzzy-nonexistent')).toHaveLength(0);
  });

  it('returns empty for empty query', () => {
    expect(searchCatalog('')).toHaveLength(0);
    expect(searchCatalog('   ')).toHaveLength(0);
  });
});

describe('SkillFinderView', () => {
  // Rendering the full catalog (8 entries × prerequisites + tools) is heavy
  // under parallel worker load — allow extra time for the whole-view tests.
  it('renders the heading and shows all catalog entries by default', { timeout: 15000 }, () => {
    render(<SkillFinderView />);
    expect(screen.getByRole('heading', { name: /skill finder/i })).toBeInTheDocument();
    for (const entry of SKILL_CATALOG) {
      expect(screen.getByRole('heading', { name: entry.tech })).toBeInTheDocument();
    }
  });

  it('shows Godot results when searching "godot"', () => {
    render(<SkillFinderView />);
    const input = screen.getByPlaceholderText(/try "godot"/i);
    fireEvent.change(input, { target: { value: 'godot' } });
    expect(screen.getByRole('heading', { name: 'Godot' })).toBeInTheDocument();
    // Other techs should be filtered out
    expect(screen.queryByRole('heading', { name: 'Blender' })).not.toBeInTheDocument();
  });

  it('shows recommended MCP tools for Godot with links', () => {
    render(<SkillFinderView />);
    fireEvent.change(screen.getByPlaceholderText(/try "godot"/i), { target: { value: 'godot' } });
    // godot-mcp appears as both a prerequisite and a recommended tool
    const links = screen.getAllByRole('link', { name: /Coding-Solo\/godot-mcp/i });
    expect(links.length).toBe(2);
    for (const link of links) {
      expect(link).toHaveAttribute('href', 'https://github.com/Coding-Solo/godot-mcp');
      expect(link).toHaveAttribute('target', '_blank');
    }
  });

  it('shows kind badges (MCP Server / Agent Skill)', () => {
    render(<SkillFinderView />);
    fireEvent.change(screen.getByPlaceholderText(/try "godot"/i), { target: { value: 'godot' } });
    expect(screen.getAllByText('MCP Server').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Agent Skill').length).toBeGreaterThan(0);
  });

  it('shows quick chips for popular techs', () => {
    render(<SkillFinderView />);
    const chip = screen.getByRole('button', { name: /^godot$/i });
    fireEvent.click(chip);
    expect(screen.getByRole('heading', { name: 'Godot' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Blender' })).not.toBeInTheDocument();
  });

  it('shows no-results message for unknown tech', () => {
    render(<SkillFinderView />);
    fireEvent.change(screen.getByPlaceholderText(/try "godot"/i), { target: { value: 'quantum-frobnicator' } });
    expect(screen.getByText(/no results for/i)).toBeInTheDocument();
  });

  it('clears search with the X button', () => {
    render(<SkillFinderView />);
    const input = screen.getByPlaceholderText(/try "godot"/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'godot' } });
    fireEvent.click(screen.getByRole('button', { name: /clear search/i }));
    expect(input.value).toBe('');
    // All entries visible again
    expect(screen.getByRole('heading', { name: 'Blender' })).toBeInTheDocument();
  });

  it('shows the "Install these first" prerequisites section', () => {
    render(<SkillFinderView />);
    fireEvent.change(screen.getByPlaceholderText(/try "godot"/i), { target: { value: 'godot' } });
    expect(screen.getByRole('heading', { name: /install these first/i })).toBeInTheDocument();
  });

  it('lists prerequisite tools before the recommended tools', () => {
    render(<SkillFinderView />);
    fireEvent.change(screen.getByPlaceholderText(/try "godot"/i), { target: { value: 'godot' } });
    // The Godot entry has godot-mcp as a prerequisite AND as a recommended tool
    const godotMcpLinks = screen.getAllByRole('link', { name: /Coding-Solo\/godot-mcp/i });
    expect(godotMcpLinks.length).toBe(2);
    // The first link (prerequisite) must come before the second (recommended)
    expect(
      godotMcpLinks[0].compareDocumentPosition(godotMcpLinks[1]) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('every catalog entry has prerequisites defined', () => {
    for (const entry of SKILL_CATALOG) {
      expect(entry.prerequisites, `prerequisites missing for ${entry.tech}`).toBeDefined();
      expect(entry.prerequisites!.length).toBeGreaterThan(0);
    }
  });
});
