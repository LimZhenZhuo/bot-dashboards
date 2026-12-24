import { describe, it, expect, beforeEach } from 'vitest';
import {
  exportPersonalData,
  importPersonalData,
  PERSONAL_DATA_KEYS,
} from './personalData';

describe('personalData backup/restore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('exports only the personal data keys that exist', () => {
    localStorage.setItem('live-dashboard-bookmarks', JSON.stringify([{ id: 'a' }]));
    localStorage.setItem('unrelated-key', 'nope');

    const backup = exportPersonalData();

    expect(backup.version).toBe(1);
    expect(backup.exportedAt).toBeTruthy();
    expect(Object.keys(backup.data)).toEqual(['live-dashboard-bookmarks']);
    expect(backup.data['live-dashboard-bookmarks']).toEqual([{ id: 'a' }]);
  });

  it('round-trips export → import', () => {
    localStorage.setItem('live-dashboard-learnings', JSON.stringify([{ id: 'l1', text: 'x' }]));
    localStorage.setItem('live-dashboard-read-brief-ids', JSON.stringify(['a', 'b']));

    const backup = exportPersonalData();
    localStorage.clear();

    const { imported } = importPersonalData(JSON.stringify(backup));

    expect(imported).toEqual(['live-dashboard-learnings', 'live-dashboard-read-brief-ids']);
    expect(localStorage.getItem('live-dashboard-read-brief-ids')).toBe('["a","b"]');
    expect(localStorage.getItem('live-dashboard-learnings')).toBe('[{"id":"l1","text":"x"}]');
  });

  it('accepts a flat key map (no wrapper object)', () => {
    const flat = JSON.stringify({
      'live-dashboard-preferences': { lastCategory: 'ai-models' },
    });

    const { imported } = importPersonalData(flat);

    expect(imported).toEqual(['live-dashboard-preferences']);
    expect(localStorage.getItem('live-dashboard-preferences')).toBe(
      '{"lastCategory":"ai-models"}'
    );
  });

  it('throws on invalid JSON', () => {
    expect(() => importPersonalData('not json {')).toThrow(/invalid JSON/i);
  });

  it('throws when the backup contains no dashboard data', () => {
    expect(() => importPersonalData('{"foo": 1}')).toThrow(/no dashboard data/i);
  });

  it('ignores unknown keys and imports only known ones', () => {
    const { imported } = importPersonalData(
      JSON.stringify({
        'live-dashboard-seen-brief-ids': ['x'],
        'some-other-app': { a: 1 },
      })
    );

    expect(imported).toEqual(['live-dashboard-seen-brief-ids']);
    expect(localStorage.getItem('some-other-app')).toBeNull();
  });

  it('lists every personal data key', () => {
    expect(PERSONAL_DATA_KEYS).toContain('live-dashboard-bookmarks');
    expect(PERSONAL_DATA_KEYS).toContain('live-dashboard-learnings');
    expect(PERSONAL_DATA_KEYS).toContain('live-dashboard-read-brief-ids');
    expect(PERSONAL_DATA_KEYS).toContain('live-dashboard-seen-brief-ids');
    expect(PERSONAL_DATA_KEYS).toContain('live-dashboard-filter-presets');
    expect(PERSONAL_DATA_KEYS).toContain('live-dashboard-preferences');
  });
});
