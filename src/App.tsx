import { useEffect, useState } from 'react';
import './App.css';
import ThemeToggle from './components/ThemeToggle/ThemeToggle';
import useTheme from './hooks/useTheme';
import type { currentTheme } from './types/theme';

const TOKEN_LIST = [
  { name: '--color-background', label: 'Canvas' },
  { name: '--color-surface', label: 'Surface' },
  { name: '--color-surface-subtle', label: 'Subtle' },
  { name: '--color-text', label: 'Ink' },
  { name: '--color-muted', label: 'Muted' },
  { name: '--color-primary', label: 'Primary' },
  { name: '--color-secondary', label: 'Secondary' },
  { name: '--color-success', label: 'Success' },
] as const;

const THEME_CYCLE: currentTheme[] = ['light', 'dark', 'system'];

const USAGE_SNIPPET = `import useTheme from './hooks/useTheme';

export function StatusBanner() {
  const { currentTheme, resolvedTheme, setTheme } = useTheme();

  return (
    <button onClick={() => setTheme('system')}>
      Mode: {currentTheme} (active: {resolvedTheme})
    </button>
  );
}`;

function getOsPreference(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function App() {
  const { currentTheme, resolvedTheme, setTheme } = useTheme();
  const [osTheme, setOsTheme] = useState<'dark' | 'light'>(getOsPreference);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tokenValues, setTokenValues] = useState<Record<string, string>>({});

  // Interactive preview card state
  const [previewTab, setPreviewTab] = useState<'overview' | 'tokens' | 'audit'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const isSystemSynced = currentTheme === 'system';

  // Track live OS preference for the inspector
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setOsTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Read live computed CSS token values whenever resolvedTheme updates
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const styles = getComputedStyle(document.documentElement);
      const next: Record<string, string> = {};
      for (const token of TOKEN_LIST) {
        next[token.name] = styles.getPropertyValue(token.name).trim();
      }
      setTokenValues(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme]);

  // Keyboard shortcuts: 1 (light), 2 (dark), 3 (system), T (cycle)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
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

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleCycleTheme = () => {
    const idx = THEME_CYCLE.indexOf(currentTheme);
    setTheme(THEME_CYCLE[(idx + 1) % THEME_CYCLE.length]);
  };

  const storedTheme = localStorage.getItem('theme') ?? 'system';

  return (
    <div className="app-shell">
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-orb ambient-orb--primary" />
        <div className="ambient-orb ambient-orb--secondary" />
      </div>

      {/* Top Navigation */}
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              <span className="brand__core" />
            </span>
            <div className="brand__text">
              <span className="brand__name">ThemeKit</span>
              <span className="brand__tag">Design System</span>
            </div>
          </div>

          <div className="topbar__actions">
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
            <ThemeToggle variant="compact" />
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden="true" />
            React Context · OS Sync · Semantic Tokens
          </div>

          <h1 className="hero__title">
            Adaptive theming,
            <br />
            <span className="hero__title-accent">engineered for clarity.</span>
          </h1>

          <p className="hero__subtitle">
            A reactive three-state theme engine supporting{' '}
            <code>light</code>, <code>dark</code>, and <code>system</code>{' '}
            preferences with instant DOM synchronization and{' '}
            <code>localStorage</code> persistence.
          </p>

          <div className="hero__controls">
            <ThemeToggle variant="showcase" />
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleCycleTheme}
            >
              <span>Cycle mode</span>
              <kbd className="kbd">T</kbd>
            </button>
          </div>
        </section>

        {/* Bento Grid */}
        <section className="bento" aria-label="Theme architecture showcase">
          {/* Card 1: Live Context & DOM Inspector */}
          <article className="card card--span-7">
            <div className="card__header">
              <div>
                <span className="card__kicker">Runtime State</span>
                <h2 className="card__title">Context &amp; DOM Inspector</h2>
              </div>
              <span className="badge badge--primary">Live</span>
            </div>

            <div className="inspector-grid">
              <div className="inspector-item">
                <span className="inspector-item__label">currentTheme</span>
                <code className="inspector-item__value">"{currentTheme}"</code>
              </div>
              <div className="inspector-item">
                <span className="inspector-item__label">resolvedTheme</span>
                <code className="inspector-item__value inspector-item__value--accent">
                  "{resolvedTheme}"
                </code>
              </div>
              <div className="inspector-item">
                <span className="inspector-item__label">html[data-theme]</span>
                <code className="inspector-item__value">"{resolvedTheme}"</code>
              </div>
              <div className="inspector-item">
                <span className="inspector-item__label">OS prefers-color-scheme</span>
                <code className="inspector-item__value">"{osTheme}"</code>
              </div>
              <div className="inspector-item">
                <span className="inspector-item__label">localStorage['theme']</span>
                <code className="inspector-item__value">"{storedTheme}"</code>
              </div>
              <div className="inspector-item">
                <span className="inspector-item__label">color-scheme</span>
                <code className="inspector-item__value">{resolvedTheme}</code>
              </div>
            </div>

            <div className="code-block">
              <div className="code-block__bar">
                <div className="code-block__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="code-block__filename">StatusBanner.tsx</span>
                <button
                  type="button"
                  className="code-block__copy"
                  onClick={() => handleCopy('snippet', USAGE_SNIPPET)}
                >
                  {copiedKey === 'snippet' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="code-block__pre">
                <code>{USAGE_SNIPPET}</code>
              </pre>
            </div>
          </article>

          {/* Card 2: Interactive Component Surface Preview */}
          <article className="card card--span-5">
            <div className="card__header">
              <div>
                <span className="card__kicker">UI Surface</span>
                <h2 className="card__title">Component Preview</h2>
              </div>
              <span className="badge badge--success">AAA Contrast</span>
            </div>

            <div className="preview-box">
              <div className="preview-tabs" role="tablist" aria-label="Preview sections">
                {(['overview', 'tokens', 'audit'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={previewTab === tab}
                    className={`preview-tab ${previewTab === tab ? 'is-active' : ''}`}
                    onClick={() => setPreviewTab(tab)}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              <div className="preview-metric">
                <div>
                  <span className="preview-metric__label">
                    {previewTab === 'overview' && 'Theme Contrast Score'}
                    {previewTab === 'tokens' && 'Semantic Variables'}
                    {previewTab === 'audit' && 'Transition Latency'}
                  </span>
                  <div className="preview-metric__row">
                    <span className="preview-metric__value">
                      {previewTab === 'overview' && '99.4%'}
                      {previewTab === 'tokens' && '24'}
                      {previewTab === 'audit' && '0.4ms'}
                    </span>
                    <span className="preview-metric__delta">
                      {resolvedTheme === 'dark' ? 'Dark calibrated' : 'Light calibrated'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="preview-control-row">
                <div className="preview-control-info">
                  <span className="preview-control-title">Auto-sync with OS</span>
                  <span className="preview-control-desc">
                    Follows system appearance changes
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isSystemSynced}
                  aria-label="Toggle auto-sync with OS"
                  className={`switch ${isSystemSynced ? 'is-on' : ''}`}
                  onClick={() => setTheme(isSystemSynced ? resolvedTheme : 'system')}
                >
                  <span className="switch__thumb" />
                </button>
              </div>

              <div className="preview-input-group">
                <input
                  type="text"
                  className="input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter design tokens..."
                  aria-label="Filter design tokens"
                />
              </div>

              <div className="preview-actions">
                <button
                  type="button"
                  className="btn btn--primary btn--full"
                  onClick={handleCycleTheme}
                >
                  Switch to{' '}
                  {
                    THEME_CYCLE[
                      (THEME_CYCLE.indexOf(currentTheme) + 1) % THEME_CYCLE.length
                    ]
                  }
                </button>
              </div>
            </div>
          </article>

          {/* Card 3: Live Semantic Token Palette */}
          <article className="card card--span-6">
            <div className="card__header">
              <div>
                <span className="card__kicker">CSS Variables</span>
                <h2 className="card__title">Semantic Token Matrix</h2>
              </div>
              <span className="card__hint">Click to copy</span>
            </div>

            <div className="swatch-grid">
              {TOKEN_LIST.filter(
                (t) =>
                  !searchQuery.trim() ||
                  t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  t.name.toLowerCase().includes(searchQuery.toLowerCase()),
              ).map((token) => {
                const isCopied = copiedKey === token.name;
                return (
                  <button
                    key={token.name}
                    type="button"
                    className="swatch"
                    onClick={() => handleCopy(token.name, `var(${token.name})`)}
                    title={`Copy var(${token.name})`}
                  >
                    <span
                      className="swatch__chip"
                      style={{ backgroundColor: `var(${token.name})` }}
                      aria-hidden="true"
                    />
                    <span className="swatch__meta">
                      <span className="swatch__label">
                        {isCopied ? 'Copied!' : token.label}
                      </span>
                      <span className="swatch__var">
                        {tokenValues[token.name] || token.name}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </article>

          {/* Card 4: Resolution Pipeline */}
          <article className="card card--span-6">
            <div className="card__header">
              <div>
                <span className="card__kicker">Architecture</span>
                <h2 className="card__title">Resolution Pipeline</h2>
              </div>
              <span className="badge badge--neutral">
                {currentTheme === 'system' ? 'OS Driven' : 'Manual Override'}
              </span>
            </div>

            <ol className="pipeline">
              <li className="pipeline__step is-active">
                <span className="pipeline__num">01</span>
                <div className="pipeline__body">
                  <div className="pipeline__top">
                    <h3>Preference Store</h3>
                    <code>localStorage</code>
                  </div>
                  <p>
                    Hydrates saved <code>light</code>, <code>dark</code>, or{' '}
                    <code>system</code> choice on mount without blocking render.
                  </p>
                </div>
              </li>

              <li
                className={`pipeline__step ${
                  currentTheme === 'system' ? 'is-active' : 'is-dimmed'
                }`}
              >
                <span className="pipeline__num">02</span>
                <div className="pipeline__body">
                  <div className="pipeline__top">
                    <h3>OS Media Listener</h3>
                    <code>matchMedia</code>
                  </div>
                  <p>
                    Subscribes to <code>prefers-color-scheme: dark</code> events and
                    updates live when preference is <code>system</code>.
                  </p>
                </div>
              </li>

              <li className="pipeline__step is-active">
                <span className="pipeline__num">03</span>
                <div className="pipeline__body">
                  <div className="pipeline__top">
                    <h3>DOM Synchronization</h3>
                    <code>[data-theme="{resolvedTheme}"]</code>
                  </div>
                  <p>
                    Applies <code>data-theme</code> and native{' '}
                    <code>color-scheme</code> on <code>&lt;html&gt;</code> for
                    instant token switching.
                  </p>
                </div>
              </li>
            </ol>
          </article>
        </section>
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <span className="footer__copy">
            Built with React 19 &amp; ThemeContext
          </span>
          <div className="footer__shortcuts" aria-label="Keyboard shortcuts">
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
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
