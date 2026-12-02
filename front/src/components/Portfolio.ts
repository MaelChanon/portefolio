import { Command, Component, Head, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Schema } from 'effect';
import { css } from '../../styled-system/css';
import { portfolioIn } from '../data/Portfolio.ts';
import { LANG_STORAGE_KEY, Lang, messages } from '../i18n.ts';
import { raised } from '../styles/raised.ts';
import { setThemeToggleLanguage } from '../theme.ts';
import { Presentation } from './Presentation.ts';
import { Projects } from './Projects.ts';
import { Timeline } from './Timeline.ts';

const page = css({ width: '100%', maxWidth: '1080px' });

// Sits left of the theme toggle, in the same embossed style.
const languageToggle = css(raised, {
  position: 'fixed',
  top: '1rem',
  right: '4.5rem',
  zIndex: '10',
  width: '44px',
  height: '44px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  color: 'fg.strong',
  fontFamily: 'body',
  fontSize: '0.9rem',
  fontWeight: '700',
  cursor: 'pointer',
  _focusVisible: { outline: '2px solid {colors.accent}', outlineOffset: '2px' },
});

/** Remembers the visitor's language and applies it to the rest of the document. */
const SaveLanguage = Command.make('portfolio/SaveLanguage', { args: { lang: Lang } }, ({ lang }) =>
  Effect.sync(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // The choice just won't survive a reload.
    }
    document.documentElement.lang = lang;
    setThemeToggleLanguage(lang);
  }).pipe(Effect.as(Component.noop))
);

export const PortfolioMessage = UiSchema.TaggedEnum({
  ClickedLanguageToggle: {},
});

/** The whole page, built from the content of `portfolio.json` in the visitor's language. */
export const Portfolio = Html.component({
  name: 'Portfolio',
  props: Schema.Struct({ lang: Lang }),
  model: Schema.Struct({ lang: Lang }),
  message: PortfolioMessage,
}).make({
  init: ($) => ({ lang: $.props.lang }),
  update: {
    ClickedLanguageToggle: ($) => {
      const lang = $.model.lang === 'fr' ? 'en' : 'fr';
      return $.set({ lang }).run(SaveLanguage.make({ lang }));
    },
  },
  head: ({ model }) => {
    const { owner } = portfolioIn(model.lang);
    return [Head.title(`${owner.firstName} ${owner.lastName}`)];
  },
  view: (h, model) => {
    const portfolio = portfolioIn(model.lang);
    const t = messages[model.lang];
    return h.main
      .class(page)
      .children(
        h.button
          .class(languageToggle)
          .attrs({ type: 'button', 'aria-label': t.switchLanguage, title: t.switchLanguage })
          .on('click', PortfolioMessage.ClickedLanguageToggle())
          .children(model.lang === 'fr' ? 'EN' : 'FR'),
        Presentation(h, portfolio.owner, t),
        Projects(h, { props: { projects: portfolio.projects, lang: model.lang } }),
        Timeline(h, { props: { experiences: portfolio.experiences } })
      );
  },
});
