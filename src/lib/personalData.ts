/** localStorage keys that hold the user's personal dashboard data. */
export const PERSONAL_DATA_KEYS = [
  'live-dashboard-bookmarks',
  'live-dashboard-learnings',
  'live-dashboard-read-brief-ids',
  'live-dashboard-seen-brief-ids',
  'live-dashboard-filter-presets',
  'live-dashboard-preferences',
  'live-dashboard-goals',
  'live-dashboard-pomodoro',
  'live-dashboard-habits',
  'live-dashboard-countdowns',
  'live-dashboard-world-clocks',
] as const;

export interface PersonalDataBackup {
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}

/** Collect all personal localStorage data into one backup object. */
export function exportPersonalData(): PersonalDataBackup {
  const data: Record<string, unknown> = {};
  for (const key of PERSONAL_DATA_KEYS) {
    const raw = localStorage.getItem(key);
    if (raw == null) continue;
    try {
      data[key] = JSON.parse(raw);
    } catch {
      data[key] = raw;
    }
  }
  return { version: 1, exportedAt: new Date().toISOString(), data };
}

/** Restore personal data from a backup JSON string. Returns the restored keys. */
export function importPersonalData(jsonText: string): { imported: string[] } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('Not a valid backup file (invalid JSON)');
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Not a valid backup file');
  }
  const record = parsed as Record<string, unknown>;
  // Accept both the wrapped format ({ version, data }) and a flat key map
  const source = (record.data && typeof record.data === 'object' ? record.data : record) as Record<string, unknown>;
  const imported: string[] = [];
  for (const key of PERSONAL_DATA_KEYS) {
    if (!(key in source)) continue;
    localStorage.setItem(key, JSON.stringify(source[key]));
    imported.push(key);
  }
  if (imported.length === 0) {
    throw new Error('Backup contains no dashboard data');
  }
  return { imported };
}
