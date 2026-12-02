import { css } from '../styled-system/css';
import { type Lang, messages } from './i18n.ts';
import { raised } from './styles/raised.ts';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const root = document.documentElement;

let toggle: HTMLButtonElement | undefined;
let lang: Lang = 'fr';

const toggleButton = css(raised, {
  position: 'fixed',
  top: '1rem',
  right: '1rem',
  zIndex: '10',
  width: '44px',
  height: '44px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  color: 'fg.strong',
  cursor: 'pointer',
  _focusVisible: { outline: '2px solid {colors.accent}', outlineOffset: '2px' },
});

const toggleIcon = css.raw({
  width: '22px',
  height: '22px',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.8px',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

// The button shows the theme it switches to: the moon in light mode, the sun in dark mode.
const moonIcon = css(toggleIcon, { display: 'block', _dark: { display: 'none' } });
const sunIcon = css(toggleIcon, { display: 'none', _dark: { display: 'block' } });

const toggleIcons = `
  <svg class="${sunIcon}" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
  <svg class="${moonIcon}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
  </svg>`;

/** The theme the visitor picked with the toggle; light when none (storage can be unavailable). */
const storedTheme = (): Theme => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const applyTheme = (theme: Theme) => {
  root.dataset.theme = theme;
  const t = messages[lang];
  toggle?.setAttribute('aria-label', theme === 'light' ? t.toDark : t.toLight);
};

export const setThemeToggleLanguage = (next: Lang) => {
  lang = next;
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
};

/**
 * Adds the theme toggle to the page. The initial theme is already set by the
 * inline script in index.html (to avoid a flash); the site is light unless the
 * visitor picked dark, and that choice is remembered.
 */
export const initThemeToggle = (initialLang: Lang) => {
  lang = initialLang;
  toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = toggleButton;
  toggle.innerHTML = toggleIcons;
  applyTheme(storedTheme());

  toggle.addEventListener('click', () => {
    const next: Theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice just won't survive a reload.
    }
    applyTheme(next);
  });

  document.body.prepend(toggle);
};
