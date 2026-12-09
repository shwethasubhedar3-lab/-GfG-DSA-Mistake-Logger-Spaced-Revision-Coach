import React from 'react';
import { clearAllMistakeQuestData } from '../lib/storage';
import { BugsyMascot } from './BugsyMascot';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('MistakeQuest UI boundary caught an error:', error, info.componentStack);
  }

  handleResetAndReload = (): void => {
    clearAllMistakeQuestData();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mq-page flex items-center justify-center p-6">
          <div className="mq-card max-w-md p-6 text-center">
            <div className="mx-auto flex justify-center">
              <BugsyMascot size="lg" />
            </div>
            <h1 className="mt-3 text-lg font-extrabold" style={{ color: 'var(--mq-text)' }}>
              Bugsy hit a tiny detour!
            </h1>
            <p className="mt-2 text-sm mq-muted">
              All your Mistake Finds, XP, and badges are safely saved in your browser.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mq-btn-primary px-4 py-2 text-sm font-bold cursor-pointer"
              >
                Reload MistakeQuest
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--mq-surface-soft)',
                  border: '1px solid var(--mq-border)',
                  color: 'var(--mq-text)',
                }}
              >
                Reset local cache
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
