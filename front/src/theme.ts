type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const root = document.documentElement;

/** The theme the visitor picked with the toggle; light when none (storage can be unavailable). */
const storedTheme = (): Theme => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const applyTheme = (theme: Theme, toggle: HTMLButtonElement) => {
  root.dataset.theme = theme;
  toggle.setAttribute('aria-label', theme === 'light' ? 'Passer en mode sombre' : 'Passer en mode clair');
};

/**
 * Wires the theme toggle. The initial theme is already set by the inline script
 * in index.html (to avoid a flash); the site is light unless the visitor picked dark.
 */
export const initThemeToggle = (toggle: HTMLButtonElement) => {
  applyTheme(storedTheme(), toggle);

  toggle.addEventListener('click', () => {
    const next: Theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice just won't survive a reload.
    }
    applyTheme(next, toggle);
  });
};
