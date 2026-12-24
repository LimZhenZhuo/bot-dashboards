import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { Sidebar, SIDEBAR_ITEMS } from './Sidebar';

const defaultProps = {
  activeView: 'digest' as const,
  onNavigate: vi.fn(),
  mobileOpen: false,
  onMobileClose: vi.fn(),
};

describe('Sidebar', () => {
  it('renders all navigation items', () => {
    render(<Sidebar {...defaultProps} />);
    // The nav renders twice (desktop aside + mobile drawer), so scope to the aside
    const aside = screen.getByRole('complementary', { name: 'Sidebar' });
    for (const item of SIDEBAR_ITEMS) {
      // Collapsed rail: labels are exposed via aria-label on the buttons
      expect(within(aside).getByRole('button', { name: item.label })).toBeInTheDocument();
    }
  });

  it('marks the active view with aria-current="page"', () => {
    render(<Sidebar {...defaultProps} activeView="skill-finder" />);
    const active = screen
      .getAllByRole('button')
      .find(btn => btn.getAttribute('aria-current') === 'page');
    expect(active).toBeDefined();
    // Collapsed rail exposes the label via aria-label
    expect(active?.getAttribute('aria-label')).toBe('Skill Finder');
  });

  it('calls onNavigate with the clicked view id', () => {
    render(<Sidebar {...defaultProps} />);
    const aside = screen.getByRole('complementary', { name: 'Sidebar' });
    fireEvent.click(within(aside).getByRole('button', { name: 'Top Skills & MCP' }));
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('top-tools');
  });

  it('collapses to an icon rail by default and expands on hover', () => {
    render(<Sidebar {...defaultProps} />);
    const aside = screen.getByRole('complementary', { name: 'Sidebar' });

    // Two navs live in the aside: the icon rail and the expanded overlay panel
    const navs = aside.querySelectorAll('nav');
    expect(navs.length).toBe(2);
    const panel = navs[1].parentElement as HTMLElement;

    // Collapsed: rail stays a fixed 72px in layout; the panel is mounted but
    // hidden (slides off-screen, transparent, removed from AT)
    expect(aside).toHaveClass('w-[4.5rem]');
    expect(panel).toHaveClass('invisible');
    expect(panel).toHaveClass('-translate-x-full');
    expect(panel).toHaveAttribute('aria-hidden', 'true');

    // Expand on hover: the panel slides in over the content (aside width unchanged)
    fireEvent.mouseEnter(aside);
    expect(aside).toHaveClass('w-[4.5rem]');
    expect(panel).toHaveClass('w-64');
    expect(panel).toHaveClass('translate-x-0');
    expect(panel).toHaveClass('opacity-100');
    expect(panel).not.toHaveAttribute('aria-hidden', 'true');
    expect(within(navs[1] as HTMLElement).getByText('Digest')).toBeInTheDocument();

    // Collapse again when the pointer leaves
    fireEvent.mouseLeave(aside);
    expect(panel).toHaveClass('invisible');
    expect(panel).toHaveClass('-translate-x-full');
    expect(panel).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the mobile drawer when mobileOpen is true', () => {
    render(<Sidebar {...defaultProps} mobileOpen />);
    expect(screen.getByRole('dialog', { name: 'Navigation menu' })).toBeInTheDocument();
  });

  it('hides the mobile drawer from AT when closed', () => {
    render(<Sidebar {...defaultProps} />);
    const drawer = screen.getByRole('dialog', { name: 'Navigation menu', hidden: true });
    // aria-hidden lives on the drawer wrapper that covers the panel + backdrop
    expect(drawer.parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('closes the drawer via the close button', () => {
    render(<Sidebar {...defaultProps} mobileOpen />);
    fireEvent.click(screen.getByRole('button', { name: 'Close navigation menu' }));
    expect(defaultProps.onMobileClose).toHaveBeenCalled();
  });

  it('closes the drawer after navigating from the drawer', () => {
    render(<Sidebar {...defaultProps} mobileOpen />);
    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' });
    fireEvent.click(within(dialog).getByText('Analytics'));
    expect(defaultProps.onNavigate).toHaveBeenCalledWith('analytics');
    expect(defaultProps.onMobileClose).toHaveBeenCalled();
  });

  it('closes the drawer on Escape', () => {
    render(<Sidebar {...defaultProps} mobileOpen />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(defaultProps.onMobileClose).toHaveBeenCalled();
  });

  it('does not close on Escape when the drawer is already closed', () => {
    render(<Sidebar {...defaultProps} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(defaultProps.onMobileClose).not.toHaveBeenCalled();
  });
});
