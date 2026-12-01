import { Component, Mount, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { type Logo, Project } from '@portefolio/shared';
import { Effect, Schema } from 'effect';
import { GithubIcon } from './icons.ts';

/** Ends once the element has scrolled into view. */
const RevealOnScroll = Mount.make('RevealOnScroll', {}, (node: HTMLElement) =>
  Effect.callback<void>((resume) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          resume(Effect.void);
        }
      },
      { rootMargin: '10px', threshold: 0.3 }
    );
    observer.observe(node);
    return Effect.sync(() => observer.disconnect());
  })
);

/**
 * Browsers only autoplay muted videos, and the `muted` attribute set after the
 * element is created doesn't mute it: the property has to be set.
 */
const PlayMuted = Mount.make('PlayMuted', {}, (node: HTMLVideoElement) =>
  Effect.sync(() => {
    node.muted = true;
    node.play().catch(() => undefined);
  }).pipe(Effect.as(Component.noop))
);

export const ProjectsMessage = UiSchema.TaggedEnum({
  CompletedRevealOnScroll: { id: Schema.Int },
});

const ProjectsDef = Html.component({
  name: 'Projects',
  props: Schema.Struct({ projects: Schema.Array(Project) }),
  // The projects that have scrolled into view, so their slide-in has played.
  model: Schema.Struct({ revealed: Schema.Array(Schema.Int) }),
  message: ProjectsMessage,
});

const externalLink = { target: '_blank', rel: 'noopener noreferrer' } as const;

const TechnologyIcon = ProjectsDef.fragment((h, logo: Logo) =>
  h.a
    .key(String(logo.id))
    .class('technology')
    .attrs({ ...externalLink, href: logo.link, title: logo.alt })
    .style({ '--technology-color': logo.color })
    .children(
      h.span.class('technology-hex').children(h.span.class('technology-hex-inner')),
      h.img.attrs({ src: logo.photo, alt: logo.alt, width: '75', height: '75', loading: 'lazy' })
    )
);

const ProjectCard = ProjectsDef.fragment(
  (h, project: Project, fromLeft: boolean, revealed: boolean) =>
    h.article
      .key(String(project.id))
      .class('project', fromLeft ? 'project--left' : 'project--right', revealed && 'project--revealed')
      .onMount(
        RevealOnScroll().pipe(
          Mount.map(() => ProjectsMessage.CompletedRevealOnScroll({ id: project.id }))
        )
      )
      .children(
        h.div
          .class('project-info')
          .children(
            h.div.children(
              h.h3.class('project-title').children(project.name),
              h.p.class('project-description').children(project.description),
              project.logos.length > 0 &&
                h.div
                  .class('project-technologies')
                  .children(project.logos.map((logo) => TechnologyIcon(h, logo)))
            ),
            h.div
              .class('project-links')
              .children(
                h.a
                  .class('project-link')
                  .attrs({
                    ...externalLink,
                    href: project.githubLink,
                    'aria-label': `Code source de ${project.name} sur GitHub`,
                  })
                  .children(GithubIcon(h))
              )
          ),
        h.div
          .class('project-video')
          .children(
            h.video
              .attrs({ autoplay: '', loop: '', muted: '', playsinline: '', preload: 'metadata' })
              .onMount(PlayMuted())
              .children(
                h.source.attrs({ src: project.videoLink, type: 'video/mp4' }),
                'Votre navigateur ne lit pas les vidéos.'
              )
          )
      )
);

/** The projects, sliding in alternately from the left and the right. */
export const Projects = ProjectsDef.make({
  init: () => ({ revealed: [] }),
  update: {
    CompletedRevealOnScroll: ($, { id }) =>
      $.evolve({ revealed: (revealed) => (revealed.includes(id) ? revealed : [...revealed, id]) }),
  },
  view: (h, model) =>
    h.section
      .class('projects')
      .attr('aria-label', 'Projets')
      .children(
        h.props.projects.map((project, index) =>
          ProjectCard(h, project, index % 2 === 0, model.revealed.includes(project.id))
        )
      ),
});
