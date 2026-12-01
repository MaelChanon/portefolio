import { Component, Head } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema } from 'effect';
import { AsyncResult } from 'effect/reactivity';
import { GetOwnerProfile } from '../api/GetOwnerProfile.ts';
import { Presentation } from './Presentation.ts';
import { Projects } from './Projects.ts';
import { Timeline } from './Timeline.ts';

const OWNER_ID = 1;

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
          .class('page-status')
          .children(h.div.class('loader').attrs({ role: 'status', 'aria-label': 'Chargement' })),
      onError: (error) =>
        h.p
          .class('page-status')
          .attr('role', 'alert')
          .children(
            error._tag === 'OwnerNotFound'
              ? 'Profil introuvable.'
              : `Impossible de charger le profil : ${error.reason}`
          ),
      onDefect: () =>
        h.p.class('page-status').attr('role', 'alert').children('Une erreur inattendue est survenue.'),
      onSuccess: ({ value: owner }) =>
        h.main
          .class('page')
          .children(
            Presentation(h, owner),
            Projects(h, { props: { projects: owner.projects } }),
            Timeline(h, { props: { experiences: owner.experiences } })
          ),
    }),
});

/** The whole page, with the profile query's implementation provided. */
export const Portfolio = PortfolioNoDeps.pipe(Component.provide(GetOwnerProfile.layer));
