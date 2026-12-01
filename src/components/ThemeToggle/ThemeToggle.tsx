import useTheme from '../../hooks/useTheme';
import type { currentTheme } from '../../types/theme';
import './ThemeToggle.css';

interface ThemeToggleProps {
  variant?: 'compact' | 'showcase';
}

const THEME_OPTIONS: {
  value: currentTheme;
  label: string;
  shortcut: string;
}[] = [
  { value: 'light', label: 'Light', shortcut: '1' },
  { value: 'dark', label: 'Dark', shortcut: '2' },
  { value: 'system', label: 'System', shortcut: '3' },
];

function ThemeIcon({ theme }: { theme: currentTheme }) {
  if (theme === 'light') {
    return (
      <svg
        className="theme-toggle__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    );
  }

  if (theme === 'dark') {
    return (
      <svg
        className="theme-toggle__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    );
  }

  return (
    <svg
      className="theme-toggle__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}

export default function ThemeToggle({ variant = 'compact' }: ThemeToggleProps) {
  const { currentTheme, resolvedTheme, setTheme } = useTheme();
  const activeIndex = Math.max(
    0,
    THEME_OPTIONS.findIndex((opt) => opt.value === currentTheme),
  );

  return (
    <div
      className={`theme-toggle theme-toggle--${variant}`}
      role="group"
      aria-label="Theme preference"
      data-resolved={resolvedTheme}
      style={{ '--active-index': activeIndex } as React.CSSProperties}
    >
      <span className="theme-toggle__indicator" aria-hidden="true" />
      {THEME_OPTIONS.map((option) => {
        const isActive = currentTheme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className="theme-toggle__button"
            aria-pressed={isActive}
            onClick={() => setTheme(option.value)}
            title={`Switch to ${option.label} theme (${option.shortcut})`}
          >
            <ThemeIcon theme={option.value} />
            <span className="theme-toggle__label">{option.label}</span>
            {variant === 'showcase' && (
              <kbd className="theme-toggle__kbd">{option.shortcut}</kbd>
            )}
          </button>
        );
      })}
    </div>
  );
}
