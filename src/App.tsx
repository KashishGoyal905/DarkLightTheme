import { useEffect, useState } from 'react';
import './App.css';
import ThemeToggle from './components/ThemeToggle/ThemeToggle';
import useTheme from './hooks/useTheme';
import type { currentTheme } from './types/theme';

const THEME_CYCLE: currentTheme[] = ['light', 'dark', 'system'];

function getOsPreference(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function App() {
  const { currentTheme, resolvedTheme, setTheme } = useTheme();
  const [osTheme, setOsTheme] = useState<'dark' | 'light'>(getOsPreference);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setOsTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === '1') setTheme('light');
      else if (event.key === '2') setTheme('dark');
      else if (event.key === '3') setTheme('system');
      else if (event.key.toLowerCase() === 't') {
        const idx = THEME_CYCLE.indexOf(currentTheme);
        setTheme(THEME_CYCLE[(idx + 1) % THEME_CYCLE.length]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentTheme, setTheme]);

  return (
    <div className="viewport-shell">
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-orb ambient-orb--primary" />
        <div className="ambient-orb ambient-orb--secondary" />
      </div>

      {/* Minimal Header */}
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            <span className="brand__core" />
          </span>
          <span className="brand__name">ThemeKit</span>
        </div>

        <div className="status-pill" title="Active theme resolution">
          <span className="status-pill__dot" aria-hidden="true" />
          <span className="status-pill__text">
            <strong>{currentTheme}</strong>
            <span className="status-pill__arrow" aria-hidden="true">
              →
            </span>
            <span>{resolvedTheme}</span>
          </span>
        </div>
      </header>

      {/* Single-Viewport Centerpiece */}
      <main className="stage">
        <div className="stage__hero">
          <span className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Adaptive Theme Engine
          </span>

          <h1 className="hero-title">
            Light, Dark, or{' '}
            <span className="hero-title__accent">System Sync.</span>
          </h1>

          <p className="hero-subtitle">
            Instant <code>data-theme</code> synchronization with OS{' '}
            <code>prefers-color-scheme</code> reactivity and{' '}
            <code>localStorage</code> persistence.
          </p>
        </div>

        <div className="stage__card">
          <div className="stage__toggle-wrap">
            <ThemeToggle variant="showcase" />
          </div>

          <div className="state-strip" aria-label="Live theme state">
            <div className="state-cell">
              <span className="state-cell__label">Preference</span>
              <code className="state-cell__value">{currentTheme}</code>
            </div>
            <div className="state-cell">
              <span className="state-cell__label">Resolved</span>
              <code className="state-cell__value state-cell__value--accent">
                {resolvedTheme}
              </code>
            </div>
            <div className="state-cell">
              <span className="state-cell__label">OS Mode</span>
              <code className="state-cell__value">{osTheme}</code>
            </div>
          </div>
        </div>
      </main>

      {/* Compact Shortcut Footer */}
      <footer className="shortcut-bar" aria-label="Keyboard shortcuts">
        <span>
          <kbd className="kbd">1</kbd> Light
        </span>
        <span>
          <kbd className="kbd">2</kbd> Dark
        </span>
        <span>
          <kbd className="kbd">3</kbd> System
        </span>
        <span>
          <kbd className="kbd">T</kbd> Cycle
        </span>
      </footer>
    </div>
  );
}

export default App;
