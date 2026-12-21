import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { useFilterPresets } from '../hooks/useFilterPresets';

interface FilterPresetsProps {
  activeCategory: string;
  searchQuery: string;
  selectedTags: string[];
}

export function FilterPresets({
  activeCategory,
  searchQuery,
  selectedTags,
}: FilterPresetsProps) {
  const { presets, savePreset, getPreset } = useFilterPresets();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [expandedPresetId, setExpandedPresetId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close the presets dropdown when clicking outside it
  useEffect(() => {
    if (expandedPresetId !== 'presets') return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setExpandedPresetId(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpandedPresetId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [expandedPresetId]);

  const currentPreset = getPreset(activeCategory);

  const handleSavePreset = () => {
    if (!newPresetName.trim()) return;
    savePreset({
      name: newPresetName.trim(),
      category: activeCategory as any,
      searchQuery,
      selectedTags,
    });
    setShowSaveDialog(false);
    setNewPresetName('');
  };

  return (
    <div className="space-y-4">
      {/* Presets Dropdown */}
      <div className="relative" ref={containerRef}>
        <button
          onClick={() => setExpandedPresetId(expandedPresetId === 'presets' ? null : 'presets')}
          className={cn(
            'flex items-center gap-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground',
            expandedPresetId === 'presets' && 'border-primary'
          )}
          aria-expanded={expandedPresetId === 'presets'}
          aria-haspopup="listbox"
        >
          <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span className="flex-1 text-left">{currentPreset?.name || 'Filter Presets'}</span>
          {expandedPresetId === 'presets' ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
        </button>

        {expandedPresetId === 'presets' && (
          <div className="absolute z-50 mt-2 w-full max-h-80 overflow-auto rounded-md border border-border bg-popover p-2 shadow-lg ring-1 ring-border animate-fade-in">
            {/* Save New Preset */}
            <div className="p-2 border-b border-border">
              <input
                type="text"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="New preset name..."
                className="w-full rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleSavePreset}
                  className="flex-1 rounded bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Save
                </button>
                <button
                  onClick={() => { setShowSaveDialog(false); setNewPresetName(''); }}
                  className="flex-1 rounded border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Preset List */}
            <div className="max-h-60 overflow-y-auto">
              {presets.map((preset) => (
                <div key={preset.id} className="relative group">
                  <button
                    onClick={() => {
                      // Apply preset logic would go here
                    }}
                    className={cn(
                      'flex items-center gap-2 w-full px-3 py-2 text-sm text-left rounded transition-colors',
                      'hover:bg-accent'
                    )}
                  >
                    <span className="flex-1 truncate">{preset.name}</span>
                    <span className="text-xs text-muted-foreground capitalize">{preset.category.replace(/-/g, ' ')}</span>
                  </button>
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteConfirm(preset.id);
                      }}
                      className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      aria-label="Delete preset"
                    >
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Save Preset Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="save-preset-title">
          <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={() => { setShowSaveDialog(false); setNewPresetName(''); }} aria-hidden="true" />
          <div className="relative w-full max-w-md bg-card rounded-xl border border-border shadow-xl animate-slide-up p-6">
            <h3 id="save-preset-title" className="text-lg font-semibold text-foreground mb-2">Save Filter Preset</h3>
            <p className="text-muted-foreground mb-4">Give your filter preset a name to save current filters</p>
            <input
              type="text"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              placeholder="Preset name..."
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              autoFocus
            />
            <div className="flex gap-3 justify-end mt-4">
              <button
                onClick={() => { setShowSaveDialog(false); setNewPresetName(''); }}
                className="flex-1 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePreset}
                className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
          <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={() => setShowDeleteConfirm(null)} aria-hidden="true" />
          <div className="relative w-full max-w-md bg-card rounded-xl border border-border shadow-xl animate-slide-up p-6">
            <h3 id="delete-confirm-title" className="text-lg font-semibold text-foreground mb-2">Delete preset?</h3>
            <p className="text-muted-foreground mb-6">This will permanently delete the preset. This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (showDeleteConfirm) {
                    // Delete logic would go here
                  }
                  setShowDeleteConfirm(null);
                }}
                className="flex-1 rounded-lg border border-destructive bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}