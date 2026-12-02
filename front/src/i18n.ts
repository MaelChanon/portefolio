import { Schema } from 'effect';

export const Lang = Schema.Literals(['fr', 'en']);
export type Lang = typeof Lang.Type;

export const LANG_STORAGE_KEY = 'lang';

/**
 * The language the visitor picked with the toggle, or else the browser's:
 * French for French speakers, English for everyone else.
 */
export const initialLang = (): Lang => {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'fr' || stored === 'en') return stored;
  } catch {
    // Storage can be unavailable; fall back to the browser's language.
  }
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
};

/** The interface's own text, in each language. */
export const messages = {
  fr: {
    greeting: 'Bonjour 👋,',
    myNameIs: "Je m'appelle ",
    iAm: (role: string) => `Je suis ${role}`,
    projects: 'Projets',
    sourceCode: (project: string) => `Code source de ${project} sur GitHub`,
    tryIt: 'Tester le projet',
    tryProject: (project: string) => `Tester ${project} dans un nouvel onglet`,
    noVideo: 'Votre navigateur ne lit pas les vidéos.',
    switchLanguage: 'Switch to English',
    toDark: 'Passer en mode sombre',
    toLight: 'Passer en mode clair',
  },
  en: {
    greeting: 'Hello 👋,',
    myNameIs: 'My name is ',
    iAm: (role: string) => `I'm ${role}`,
    projects: 'Projects',
    sourceCode: (project: string) => `${project} source code on GitHub`,
    tryIt: 'Try it',
    tryProject: (project: string) => `Try ${project} in a new tab`,
    noVideo: "Your browser can't play videos.",
    switchLanguage: 'Passer en français',
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
  },
} satisfies Record<Lang, unknown>;

export type Messages = (typeof messages)[Lang];
