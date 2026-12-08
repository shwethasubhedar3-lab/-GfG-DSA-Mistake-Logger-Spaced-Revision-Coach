import React from 'react';
import {
  Check,
  Database,
  FastForward,
  Link2,
  Palette,
  Trash2,
} from 'lucide-react';
import { THEME_PRESETS } from '../lib/themes';
import type { AppTab, ThemeId } from '../types';
import { BugsyMascot } from './BugsyMascot';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  dueCount: number;
  weeklyDue: boolean;
  useAI: boolean;
  onToggleAI: () => void;
  aiAvailable: boolean | null;
  theme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  connectedPlatformsCount: number;
  onOpenPlatforms: () => void;
  onLoadDemoData: () => void;
  onFastForwardSevenDays: () => void;
  onRequestClearData: () => void;
  hasFinds: boolean;
}

const TABS: Array<{ id: AppTab; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'log', label: 'Log Find' },
  { id: 'revision', label: 'Revision Time' },
  { id: 'weekly', label: 'Weekly Review' },
  { id: 'all', label: 'All Finds' },
];

export function Header({
  activeTab,
  onSelectTab,
  dueCount,
  weeklyDue,
  useAI,
  onToggleAI,
  aiAvailable,
  theme,
  onSelectTheme,
  connectedPlatformsCount,
  onOpenPlatforms,
  onLoadDemoData,
  onFastForwardSevenDays,
  onRequestClearData,
  hasFinds,
}: HeaderProps) {
  const isAiOnline = useAI && aiAvailable !== false;
  const statusText = !useAI
    ? 'Offline helper'
    : aiAvailable === false
      ? 'Offline helper'
      : 'AI online';

  return (
    <header className="mq-header sticky top-0 z-30 print:hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top Row: Brand, Navigation Tabs, AI Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--mq-text)' }}
          >
            <BugsyMascot size="sm" />
            <span>MistakeQuest</span>
          </button>

          <nav
            aria-label="MistakeQuest sections"
            className="order-3 flex w-full items-center gap-1.5 overflow-x-auto border-t pt-2.5 lg:order-2 lg:w-auto lg:border-t-0 lg:pt-0"
            style={{ borderColor: 'var(--mq-border)' }}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  style={
                    isActive
                      ? {
                          backgroundColor: 'var(--mq-accent)',
                          color: 'var(--mq-accent-text)',
                          border: '1px solid var(--mq-border)',
                        }
                      : {
                          color: 'var(--mq-muted)',
                        }
                  }
                >
                  <span>{tab.label}</span>
                  {tab.id === 'revision' && (
                    <span
                      className="inline-flex min-w-5 items-center justify-center rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums"
                      style={
                        isActive
                          ? {
                              backgroundColor: 'rgba(255,255,255,0.22)',
                              color: 'var(--mq-accent-text)',
                            }
                          : {
                              backgroundColor: 'var(--mq-accent-soft)',
                              color: 'var(--mq-text)',
                            }
                      }
                    >
                      {dueCount}
                    </span>
                  )}
                  {tab.id === 'weekly' && weeklyDue && (
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[11px] font-bold"
                      style={
                        isActive
                          ? {
                              backgroundColor: 'rgba(255,255,255,0.22)',
                              color: 'var(--mq-accent-text)',
                            }
                          : {
                              backgroundColor: 'var(--mq-accent-soft)',
                              color: 'var(--mq-text)',
                            }
                      }
                    >
                      Ready
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* AI Status & Toggle */}
          <div className="order-2 flex items-center gap-2.5 lg:order-3 shrink-0">
            <div
              className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--mq-surface-soft)',
                border: '1px solid var(--mq-border)',
                color: 'var(--mq-text)',
              }}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isAiOnline ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                aria-hidden="true"
              />
              <span>{statusText}</span>
            </div>

            <label
              className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
              style={{ color: 'var(--mq-text)' }}
            >
              <span>Use AI</span>
              <button
                type="button"
                role="switch"
                aria-checked={useAI}
                aria-label="Toggle Use AI"
                onClick={onToggleAI}
                className="relative inline-flex h-6 w-11 items-center rounded-full border transition-colors cursor-pointer"
                style={{
                  backgroundColor: useAI ? 'var(--mq-accent)' : 'var(--mq-surface-soft)',
                  borderColor: 'var(--mq-border)',
                }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    useAI ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>
          </div>
        </div>

        {/* Second Row: 1-Click Theme Switcher + Demo Controls */}
        <div
          className="flex flex-wrap items-center justify-between gap-2.5 border-t py-2.5 text-xs"
          style={{ borderColor: 'var(--mq-border)' }}
        >
          {/* Accessible 1-Click Theme Switcher */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Color themes">
            <span
              className="inline-flex items-center gap-1 pr-1 font-semibold whitespace-nowrap"
              style={{ color: 'var(--mq-muted)' }}
            >
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Theme:</span>
            </span>

            {THEME_PRESETS.map((preset) => {
              const selected = theme === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectTheme(preset.id)}
                  title={`${preset.name} — ${preset.tagline}`}
                  aria-pressed={selected}
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                  style={
                    selected
                      ? {
                          backgroundColor: 'var(--mq-accent)',
                          color: 'var(--mq-accent-text)',
                          border: 'var(--mq-border-width) solid var(--mq-border)',
                        }
                      : {
                          backgroundColor: 'var(--mq-surface-soft)',
                          color: 'var(--mq-text)',
                          border: '1px solid var(--mq-border)',
                        }
                  }
                >
                  <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                    {preset.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-2.5 w-2.5 rounded-full border border-black/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span>{preset.name}</span>
                  {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {/* Demo & Platform Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenPlatforms}
              className="mq-btn-primary inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {connectedPlatformsCount > 0
                  ? `Platforms (${connectedPlatformsCount})`
                  : 'Connect Platforms'}
              </span>
            </button>

            <button
              type="button"
              onClick={onLoadDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition-opacity hover:opacity-85 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--mq-surface-soft)',
                border: '1px solid var(--mq-border)',
                color: 'var(--mq-text)',
              }}
            >
              <Database className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              <span>Load demo data</span>
            </button>

            <button
              type="button"
              onClick={onFastForwardSevenDays}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold transition-opacity hover:opacity-85 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--mq-surface-soft)',
                border: '1px solid var(--mq-border)',
                color: 'var(--mq-text)',
              }}
            >
              <FastForward className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>Fast forward 7 days</span>
            </button>

            <button
              type="button"
              disabled={!hasFinds}
              onClick={onRequestClearData}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap cursor-pointer"
              style={{
                backgroundColor: 'var(--mq-surface-soft)',
                border: '1px solid var(--mq-border)',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear all data</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
