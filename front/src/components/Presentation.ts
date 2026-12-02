import type { Html } from '@effect/ui/html';
import type { Owner } from '../data/Portfolio.ts';
import type { Messages } from '../i18n.ts';
import { css } from '../../styled-system/css';
import { raised } from '../styles/raised.ts';
import { GithubIcon, LinkedInIcon } from './icons.ts';

const externalLink = { target: '_blank', rel: 'noopener noreferrer' } as const;

const presentation = css({
  display: 'flex',
  flexDirection: { base: 'row', lgDown: 'column' },
  alignItems: 'center',
  justifyContent: { base: 'space-around', lgDown: 'center' },
  gap: { lgDown: '2rem' },
  width: '100%',
  height: '101vh',
});

// The three lines slide in one after the other.
const greeting = css({
  '& > p': {
    fontSize: { base: '2rem', mdDown: '1.4rem', xsDown: '1rem' },
    opacity: '0',
    animation: 'slideInLeft 1.5s forwards',
  },
  '& > p:nth-child(2)': { animationDelay: '0.2s' },
  '& > p:nth-child(3)': { animationDelay: '0.4s' },
});

// A blinking caret after the name, and a marker stroke behind it.
const highlight = css({
  position: 'relative',
  borderRight: '3px solid',
  animation: 'blink 0.6s steps(10) infinite',
  _before: {
    content: '""',
    position: 'absolute',
    left: '-2px',
    bottom: '0',
    zIndex: '-1',
    width: 'calc(100% + 4px)',
    height: '60%',
    backgroundColor: 'highlight',
    transform: 'rotate(-2deg)',
  },
});

const noWrap = css({ whiteSpace: 'nowrap' });

const contact = css({
  display: 'flex',
  gap: '20px',
  paddingTop: '5px',
  opacity: '0',
  animation: 'slideInBottom 1.5s forwards',
  animationDelay: '0.6s',
});

const socialLink = css.raw(raised, {
  width: '50px',
  height: '50px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '15%',
  color: 'fg.strong',
  transition: 'color 0.2s',
});

const linkedinLink = css(socialLink, { _hover: { color: 'linkedin' } });
const githubLink = css(socialLink, { _hover: { color: 'github' } });

const profile = css({
  width: { base: '18rem', mdDown: '10rem' },
  height: { base: '18rem', mdDown: '10rem' },
  borderRadius: '50%',
  objectFit: 'cover',
  opacity: '0',
  animation: 'slideInTop 1.5s forwards',
  animationDelay: '0.5s',
});

/** The hero: greeting, contact links and profile photo. */
export const Presentation = <M>(h: Html.H<M>, owner: Owner, t: Messages) => {
  const fullName = `${owner.firstName} ${owner.lastName}`;
  return h.header.class(presentation).children(
    h.div.children(
      h.div
        .class(greeting)
        .children(
          h.p(t.greeting),
          h.p.children(t.myNameIs, h.span.class(highlight).children(h.span.class(noWrap).children(fullName))),
          h.p(t.iAm(owner.role))
        ),
      h.div
        .class(contact)
        .children(
          owner.linkedin !== undefined &&
            h.a
              .class(linkedinLink)
              .attrs({ ...externalLink, href: owner.linkedin, 'aria-label': 'LinkedIn' })
              .children(LinkedInIcon(h)),
          h.a
            .class(githubLink)
            .attrs({ ...externalLink, href: owner.github, 'aria-label': 'GitHub' })
            .children(GithubIcon(h))
        )
    ),
    h.img.class(profile).attrs({ src: owner.photo, alt: fullName, width: '190', height: '190' })
  );
};
