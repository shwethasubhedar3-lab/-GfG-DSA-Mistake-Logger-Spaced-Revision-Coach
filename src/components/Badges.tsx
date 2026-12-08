import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  HardDrive,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import type { DiagnosisSource, MistakeStatus, Outcome, Platform } from '../types';

export function PlatformBadge({ platform }: { platform: Platform }) {
  const styles: Record<Platform, string> = {
    GfG: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300',
    LeetCode:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300',
    HackerRank:
      'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800/70 dark:bg-teal-950/50 dark:text-teal-300',
    Codeforces:
      'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-300',
    CodeChef:
      'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/50 dark:text-orange-300',
    CodeStudio:
      'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-300',
    Other:
      'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${styles[platform] || styles.Other}`}
    >
      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{platform}</span>
    </span>
  );
}

export function OutcomeBadge({ outcome }: { outcome: Outcome }) {
  switch (outcome) {
    case 'TLE':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300 whitespace-nowrap shrink-0">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>TLE</span>
        </span>
      );
    case 'Runtime Error':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 whitespace-nowrap shrink-0">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Runtime Error</span>
        </span>
      );
    case 'Stuck':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300 bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-800 dark:border-violet-800/70 dark:bg-violet-950/50 dark:text-violet-300 whitespace-nowrap shrink-0">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Stuck</span>
        </span>
      );
    case 'Wrong Answer':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-300 whitespace-nowrap shrink-0">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Wrong Answer</span>
        </span>
      );
  }
}

export function StatusBadge({ status }: { status: MistakeStatus }) {
  if (status === 'mastered') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Mastered</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-300 whitespace-nowrap shrink-0">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Training</span>
    </span>
  );
}

export function SourceBadge({ source }: { source: DiagnosisSource }) {
  if (source === 'AI') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 whitespace-nowrap shrink-0">
        <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
        <span>AI</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 whitespace-nowrap shrink-0">
      <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Offline helper</span>
    </span>
  );
}
