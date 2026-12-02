import './styles.css';
import { BrowserHost } from '@effect/ui/html';
import { Effect, Layer } from 'effect';
import { Portfolio } from './components/Portfolio.ts';
import { initialLang } from './i18n.ts';
import { initThemeToggle } from './theme.ts';

const lang = initialLang();
document.documentElement.lang = lang;
initThemeToggle(lang);

Layer.launch(BrowserHost.mount(Portfolio, { lang }, document.getElementById('app')!)).pipe(Effect.runFork);
