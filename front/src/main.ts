import './styles.css';
import { BrowserHost } from '@effect/ui/html';
import { Effect, Layer } from 'effect';
import { FetchHttpClient } from 'effect/http';
import { Portfolio } from './components/Portfolio.ts';
import { initThemeToggle } from './theme.ts';

initThemeToggle(document.querySelector<HTMLButtonElement>('.theme-toggle')!);

const Main = BrowserHost.mount(Portfolio, {}, document.getElementById('app')!).pipe(
  Layer.provide(FetchHttpClient.layer)
);

Layer.launch(Main).pipe(Effect.runFork);
