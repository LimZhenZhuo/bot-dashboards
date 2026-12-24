import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useFilterPresets } from '../hooks/useFilterPresets';

interface FilterPresetsProps {
  activeCategory: string;
  searchQuery: string;
  selectedTags: string[];
  onApplyPreset: (preset: { category: string; searchQuery: string; selectedTags: string[] }) => void;
}

export function FilterPresets({
  activeCategory,
  searchQuery,
  selectedTags,
  onApplyPreset,
}: FilterPresetsProps) {
  const { presets, savePreset, deletePreset } = useFilterPresets();
  const [newPresetName, setNewPresetName] = useState('');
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

  const handleSavePreset = () => {
    if (!newPresetName.trim()) return;
    savePreset({
      name: newPresetName.trim(),
      category: activeCategory as any,
      searchQuery,
      selectedTags,
    });
    setNewPresetName('');
  };

  return (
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
        <span className="flex-1 text-left">Filter Presets</span>
        {expandedPresetId === 'presets' ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>

      {expandedPresetId === 'presets' && (
        <div className="absolute z-50 mt-2 w-full max-h-80 overflow-auto rounded-md border border-border bg-popover p-2 shadow-lg ring-1 ring-border animate-fade-in">
          {/* Save current filters as a new preset */}
          <div className="p-2 border-b border-border">
            <label htmlFor="new-preset-name" className="sr-only">New preset name</label>
            <input
              id="new-preset-name"
              type="text"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSavePreset();
                }
              }}
              placeholder="Name current filters to save..."
              className="w-full rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              onClick={handleSavePreset}
              disabled={!newPresetName.trim()}
              className="mt-2 w-full rounded bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save current filters
            </button>
          </div>

          {/* Preset List */}
          <div className="max-h-60 overflow-y-auto" role="listbox" aria-label="Saved filter presets">
            {presets.map((preset) => (
              <div key={preset.id} className="relative group flex items-center">
                <button
                  onClick={() => {
                    onApplyPreset(preset);
                    setExpandedPresetId(null);
                  }}
                  className={cn(
                    'flex items-center gap-2 w-full px-3 py-2 text-sm text-left rounded transition-colors',
                    'hover:bg-accent'
                  )}
                  role="option"
                  aria-selected={false}
                >
                  <span className="flex-1 truncate">{preset.name}</span>
                  <span className="text-xs text-muted-foreground capitalize">{preset.category.replace(/-/g, ' ')}</span>
                </button>
                {!preset.id.startsWith('default-') && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePreset(preset.id);
                    }}
                    className="mr-1.5 p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    aria-label={`Delete preset: ${preset.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}