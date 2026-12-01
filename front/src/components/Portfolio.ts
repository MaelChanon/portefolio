import { Component, Head } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema } from 'effect';
import { AsyncResult } from 'effect/reactivity';
import { GetOwnerProfile } from '../api/GetOwnerProfile.ts';
import { Presentation } from './Presentation.ts';
import { Projects } from './Projects.ts';
import { Timeline } from './Timeline.ts';
import { css } from '../../styled-system/css';

const OWNER_ID = 1;

const page = css({ width: '100%', maxWidth: '1080px' });

const pageStatus = css({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1.1rem',
  padding: '1rem',
  textAlign: 'center',
});

// A ring with a fading tail, cut out of a disc with a mask.
const loader = css({
  '--mask': 'conic-gradient(#0000 10%, #000), linear-gradient(#000 0 0) content-box',
  width: '50px',
  padding: '8px',
  aspectRatio: '1',
  borderRadius: '50%',
  backgroundColor: 'loader',
  WebkitMask: 'var(--mask)',
  mask: 'var(--mask)',
  WebkitMaskComposite: 'source-out',
  maskComposite: 'subtract',
  animation: 'spin',
});

const PortfolioNoDeps = Html.component({
  name: 'Portfolio',
  model: Schema.Struct({}),
  message: Schema.Never,
  queries: { owner: { query: GetOwnerProfile, args: () => ({ id: OWNER_ID }) } },
}).make({
  init: () => ({}),
  update: {},
  head: ({ queries }) => [
    Head.title(
      AsyncResult.isSuccess(queries.owner)
        ? `${queries.owner.value.firstname} ${queries.owner.value.lastName}`
        : 'Maël Chanon'
    ),
  ],
  view: (h) =>
    AsyncResult.matchWithError(h.queries.owner, {
      onInitial: () =>
        h.div
          .class(pageStatus)
          .children(h.div.class(loader).attrs({ role: 'status', 'aria-label': 'Chargement' })),
      onError: (error) =>
        h.p
          .class(pageStatus)
          .attr('role', 'alert')
          .children(
            error._tag === 'OwnerNotFound'
              ? 'Profil introuvable.'
              : `Impossible de charger le profil : ${error.reason}`
          ),
      onDefect: () =>
        h.p.class(pageStatus).attr('role', 'alert').children('Une erreur inattendue est survenue.'),
      onSuccess: ({ value: owner }) =>
        h.main
          .class(page)
          .children(
            Presentation(h, owner),
            Projects(h, { props: { projects: owner.projects } }),
            Timeline(h, { props: { experiences: owner.experiences } })
          ),
    }),
});

/** The whole page, with the profile query's implementation provided. */
export const Portfolio = PortfolioNoDeps.pipe(Component.provide(GetOwnerProfile.layer));
