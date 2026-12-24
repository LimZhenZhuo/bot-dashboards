import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useKeyboardShortcuts } from './useKeyboardShortcuts';

function fireKey(key: string, opts: { ctrl?: boolean; shift?: boolean; target?: HTMLElement } = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey: opts.ctrl ?? false,
    shiftKey: opts.shift ?? false,
    bubbles: true,
    cancelable: true,
  });
  (opts.target ?? document.body).dispatchEvent(event);
  return event;
}

describe('useKeyboardShortcuts', () => {
  const handlers = {
    onSearchFocus: vi.fn(),
    onNextItem: vi.fn(),
    onPrevItem: vi.fn(),
    onOpenSelected: vi.fn(),
    onExportJson: vi.fn(),
    onExportCsv: vi.fn(),
    onRefresh: vi.fn(),
    onShowHelp: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    renderHook(() => useKeyboardShortcuts(handlers));
  });

  it('focuses search on /', () => {
    fireKey('/');
    expect(handlers.onSearchFocus).toHaveBeenCalledTimes(1);
  });

  it('exports JSON on Ctrl+E and CSV on Ctrl+Shift+E (matching the docs)', () => {
    fireKey('e', { ctrl: true });
    expect(handlers.onExportJson).toHaveBeenCalledTimes(1);
    expect(handlers.onExportCsv).not.toHaveBeenCalled();

    fireKey('e', { ctrl: true, shift: true });
    expect(handlers.onExportCsv).toHaveBeenCalledTimes(1);
  });

  it('opens the selected brief on Enter only when nothing else is focused', () => {
    fireKey('Enter');
    expect(handlers.onOpenSelected).toHaveBeenCalledTimes(1);

    // Enter on a focused button must NOT trigger the global open handler
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    fireKey('Enter', { target: button });
    expect(handlers.onOpenSelected).toHaveBeenCalledTimes(1);
    document.body.removeChild(button);
  });

  it('ignores shortcuts while typing in an input', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    fireKey('j', { target: input });
    expect(handlers.onNextItem).not.toHaveBeenCalled();

    document.body.removeChild(input);
  });

  it('shows help on Shift+/', () => {
    fireKey('?', { shift: true });
    expect(handlers.onShowHelp).toHaveBeenCalledTimes(1);
  });
});
