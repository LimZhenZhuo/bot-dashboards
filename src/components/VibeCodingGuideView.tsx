import { useState } from 'react';
import {
  ClipboardCheck, ClipboardCopy, Code2, ListChecks, ShieldAlert,
  Sparkles, Wrench, CheckCircle2, TrendingUp, ExternalLink, Star,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { VIBE_GUIDE_SECTIONS, type GuideSection } from '../data/vibeCodingGuide';
import type { PromptResource } from '../types';

const SECTION_ICONS: Record<GuideSection['icon'], typeof Sparkles> = {
  prep: ListChecks,
  prompt: Sparkles,
  verify: ShieldAlert,
  pitfall: ClipboardCheck,
  tools: Wrench,
};

const SECTION_ACCENTS: Record<GuideSection['icon'], string> = {
  prep: 'text-emerald-500',
  prompt: 'text-purple-500',
  verify: 'text-sky-500',
  pitfall: 'text-amber-500',
  tools: 'text-primary',
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — no-op
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium transition-colors',
        copied ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
      )}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
    >
      {copied ? <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function PromptCard({ name, when, template }: { name: string; when: string; template: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-foreground">{name}</h4>
          <p className="text-xs text-muted-foreground">Use when: {when}</p>
        </div>
        <CopyButton text={template} label={name} />
      </div>
      <pre className="overflow-x-auto rounded-md bg-muted/60 p-3 text-xs leading-relaxed text-foreground">
        <code>{template}</code>
      </pre>
    </div>
  );
}

function SectionBlock({ section }: { section: GuideSection }) {
  const Icon = SECTION_ICONS[section.icon];
  const accent = SECTION_ACCENTS[section.icon];

  return (
    <section className="glass-panel rounded-xl border border-border p-5" aria-labelledby={`guide-${section.id}`}>
      <header className="mb-3 flex items-center gap-2.5">
        <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg bg-muted/60', accent)}>
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <h3 id={`guide-${section.id}`} className="text-base font-semibold text-foreground">{section.title}</h3>
      </header>
      <p className="mb-4 text-sm text-muted-foreground">{section.intro}</p>

      {section.steps && (
        <ol className="space-y-3">
          {section.steps.map((step, i) => (
            <li key={step.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                {i + 1}
              </span>
              <div>
                <h4 className="text-sm font-medium text-foreground">{step.title}</h4>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      )}

      {section.prompts && (
        <div className="space-y-3">
          {section.prompts.map(p => (
            <PromptCard key={p.name} {...p} />
          ))}
        </div>
      )}
    </section>
  );
}

function PromptResourcesSection({ resources }: { resources: PromptResource[] }) {
  return (
    <section className="glass-panel rounded-xl border border-border p-5" aria-labelledby="guide-prompt-resources">
      <header className="mb-3 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted/60 text-purple-500">
          <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <div>
          <h3 id="guide-prompt-resources" className="text-base font-semibold text-foreground">
            Latest Prompt Skills & Resources
          </h3>
          <p className="text-xs text-muted-foreground">
            Auto-updated from GitHub — the most-starred prompt-engineering repos right now
          </p>
        </div>
      </header>
      <ul className="space-y-2.5">
        {resources.map(r => (
          <li key={r.id}>
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 rounded-lg border border-border/60 bg-background/50 p-3 transition-all duration-200 hover:border-primary/30 hover:bg-accent/40"
            >
              <Star className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                    {r.name}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-500">
                    <Star className="h-3 w-3" aria-hidden="true" />
                    {r.stars.toLocaleString()}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{r.description}</p>
              </div>
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function VibeCodingGuideView({ promptResources = [] }: { promptResources?: PromptResource[] }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8" aria-labelledby="vibe-guide-heading">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h2 id="vibe-guide-heading" className="flex items-center gap-2 text-xl font-semibold text-foreground">
          <Code2 className="h-5 w-5 text-primary" aria-hidden="true" />
          How to VibeCoding
        </h2>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
          Prompt well, verify always, commit often
        </p>
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        A practical guide to building with AI agents: how to prepare, what to prompt,
        how to verify the output, and the pitfalls to avoid.
      </p>

      <div className="space-y-4">
        {promptResources.length > 0 && <PromptResourcesSection resources={promptResources} />}
        {VIBE_GUIDE_SECTIONS.map(section => (
          <SectionBlock key={section.id} section={section} />
        ))}
      </div>
    </section>
  );
}
