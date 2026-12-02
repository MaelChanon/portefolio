import { Component, Mount, UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Effect, Schema } from 'effect';
import { css, cva } from '../../styled-system/css';
import { Project, type Technology } from '../data/Portfolio.ts';
import { Lang, messages } from '../i18n.ts';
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
  CompletedRevealOnScroll: { index: Schema.Int },
});

const ProjectsDef = Html.component({
  name: 'Projects',
  props: Schema.Struct({ projects: Schema.Array(Project), lang: Lang }),
  // The indexes of the projects that have scrolled into view, so their slide-in has played.
  model: Schema.Struct({ revealed: Schema.Array(Schema.Int) }),
  message: ProjectsMessage,
});

const externalLink = { target: '_blank', rel: 'noopener noreferrer' } as const;

const projects = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '3rem',
  marginBottom: '5rem',
});

// Cards alternate sides, and slide in from their side once scrolled into view.
const projectCard = cva({
  base: {
    display: 'flex',
    width: '100%',
    maxWidth: '90vw',
    borderRadius: '5px',
    backgroundColor: 'surface',
    boxShadow: 'floating',
    backdropFilter: 'blur(19.4px)',
    borderWidth: '1px',
    borderColor: 'surface.border',
    transition: 'transform 1s, opacity 1s',
  },
  variants: {
    side: {
      left: { flexDirection: { base: 'row', lgDown: 'column' } },
      right: { flexDirection: { base: 'row-reverse', lgDown: 'column' } },
    },
    state: {
      hiddenLeft: { opacity: '0', transform: 'translateX(-50px)' },
      hiddenRight: { opacity: '0', transform: 'translateX(50px)' },
      revealed: { opacity: '1', transform: 'translateX(0)' },
    },
  },
});

const projectInfo = css({
  width: { base: '30%', lgDown: '100%' },
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  border: '10px solid transparent',
  fontSize: { base: '1.2rem', xlDown: '1rem' },
});

const projectTitle = css({
  color: 'accent',
  textAlign: 'center',
  fontSize: { base: '1.5rem', xlDown: '1.2rem' },
  fontWeight: '700',
  marginBottom: { base: '1rem', xlDown: '0.5rem' },
});

const projectDescription = css({ fontSize: '1.1rem' });

const projectTechnologies = css({ display: 'flex', flexWrap: 'wrap' });

// The GitHub link sits on the outer edge of the card.
const projectLinks = css.raw({
  display: 'flex',
  width: '100%',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '1rem',
});
const projectLinksLeft = css(projectLinks, { flexDirection: { base: 'row', mdDown: 'row-reverse' } });
const projectLinksRight = css(projectLinks, { flexDirection: 'row-reverse' });

const tryIt = css({
  fontSize: '1.1rem',
  color: 'accent',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  whiteSpace: 'nowrap',
  _hover: { textDecorationThickness: '2px' },
});

const projectLink = css({
  width: 'fit-content',
  lineHeight: '0',
  color: 'fg.strong',
  transition: 'color 0.2s',
  _hover: { color: 'accent' },
});

const projectVideo = css({
  width: { base: '70%', lgDown: '100%' },
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

const video = css({
  width: '100%',
  height: 'auto',
  borderRadius: '5px',
  '&::-webkit-media-controls': { display: 'none !important' },
});

// A technology logo inside a hexagon that lights up in the technology's color on hover.
const technology = css({
  position: 'relative',
  width: { base: '80px', xlDown: '55px' },
  height: { base: '80px', xlDown: '55px' },
  aspectRatio: '1.1547',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

const technologyLogo = css({
  width: '55%',
  height: '55%',
  objectFit: 'cover',
  zIndex: '1',
  transform: 'scale(var(--logo-scale, 1))',
});

const technologyHex = css({
  position: 'absolute',
  display: 'inline-block',
  overflow: 'hidden',
  width: '100%',
  height: '100%',
  borderRadius: '15px',
  opacity: '0',
  transform: 'rotate(-30deg) skewX(30deg)',
  transition: 'opacity 0.5s ease',
  _groupHover: { opacity: '0.2' },
});

const hexSegment = css.raw({
  display: 'block',
  overflow: 'hidden',
  width: 'inherit',
  height: 'inherit',
  borderRadius: 'inherit',
  transform: 'skewX(-30deg) rotate(60deg) skewX(30deg)',
});

const technologyHexInner = css(hexSegment, {
  _before: { ...hexSegment, content: '""', background: 'var(--technology-color)' },
});

const TechnologyIcon = ProjectsDef.fragment((h, tech: Technology) =>
  h.a
    .key(tech.name)
    .class(technology, 'group')
    .attrs({ ...externalLink, href: tech.link, title: tech.name })
    .style({ '--technology-color': tech.color, '--logo-scale': String(tech.logoScale ?? 1) })
    .children(
      h.span.class(technologyHex).children(h.span.class(technologyHexInner)),
      h.img.class(technologyLogo).attrs({ src: tech.logo, alt: tech.name, width: '75', height: '75', loading: 'lazy' })
    )
);

const ProjectCard = ProjectsDef.fragment(
  (h, project: Project, index: number, revealed: boolean) => {
    const t = messages[h.props.lang];
    const fromLeft = index % 2 === 0;
    return h.article
      .key(String(index))
      .class(
        projectCard({
          side: fromLeft ? 'left' : 'right',
          state: revealed ? 'revealed' : fromLeft ? 'hiddenLeft' : 'hiddenRight',
        })
      )
      .onMount(
        RevealOnScroll().pipe(
          Mount.map(() => ProjectsMessage.CompletedRevealOnScroll({ index }))
        )
      )
      .children(
        h.div
          .class(projectInfo)
          .children(
            h.div.children(
              h.h3.class(projectTitle).children(project.name),
              h.p.class(projectDescription).children(project.description),
              project.technologies.length > 0 &&
                h.div
                  .class(projectTechnologies)
                  .children(project.technologies.map((tech) => TechnologyIcon(h, tech)))
            ),
            h.div
              .class(fromLeft ? projectLinksLeft : projectLinksRight)
              .children(
                h.a
                  .class(projectLink)
                  .attrs({
                    ...externalLink,
                    href: project.github,
                    'aria-label': t.sourceCode(project.name),
                  })
                  .children(GithubIcon(h)),
                project.playground !== undefined &&
                  h.a
                    .class(tryIt)
                    .attrs({
                      ...externalLink,
                      href: project.playground,
                      'aria-label': t.tryProject(project.name),
                    })
                    .children(`${t.tryIt} ↗`)
              )
          ),
        h.div
          .class(projectVideo)
          .children(
            h.video
              .class(video)
              .attrs({ autoplay: '', loop: '', muted: '', playsinline: '', preload: 'metadata' })
              .onMount(PlayMuted())
              .children(
                h.source.attrs({ src: project.video, type: 'video/mp4' }),
                t.noVideo
              )
          )
      );
  }
);

/** The projects, sliding in alternately from the left and the right. */
export const Projects = ProjectsDef.make({
  init: () => ({ revealed: [] }),
  update: {
    CompletedRevealOnScroll: ($, { index }) =>
      $.evolve({ revealed: (revealed) => (revealed.includes(index) ? revealed : [...revealed, index]) }),
  },
  view: (h, model) =>
    h.section
      .class(projects)
      .attr('aria-label', messages[h.props.lang].projects)
      .children(
        h.props.projects.map((project, index) => ProjectCard(h, project, index, model.revealed.includes(index)))
      ),
});
