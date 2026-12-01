import './styles.css';
import { BrowserHost } from '@effect/ui/html';
import { Effect, Layer } from 'effect';
import { Portfolio } from './components/Portfolio.ts';
import { initThemeToggle } from './theme.ts';

initThemeToggle();

Layer.launch(BrowserHost.mount(Portfolio, {}, document.getElementById('app')!)).pipe(Effect.runFork);
