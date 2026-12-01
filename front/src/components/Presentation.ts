import type { Html } from '@effect/ui/html';
import type { Owner } from '@portefolio/shared';
import { GithubIcon, LinkedInIcon } from './icons.ts';

const externalLink = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** The hero: greeting, contact links and profile photo. */
export const Presentation = <M>(h: Html.H<M>, owner: Owner) => {
  const fullName = `${owner.firstname} ${owner.lastName}`;
  return h.header.class('presentation').children(
    h.div.children(
      h.div
        .class('greeting')
        .children(
          h.p('Bonjour 👋,'),
          h.p.children("Je m'appelle ", h.span.class('highlight').children(h.span(fullName))),
          h.p(`Je suis ${owner.role}`)
        ),
      h.div
        .class('contact')
        .children(
          owner.linkedinLink !== '' &&
            h.a
              .class('social-link', 'social-link--linkedin')
              .attrs({ ...externalLink, href: owner.linkedinLink, 'aria-label': 'LinkedIn' })
              .children(LinkedInIcon(h)),
          h.a
            .class('social-link', 'social-link--github')
            .attrs({ ...externalLink, href: owner.githubLink, 'aria-label': 'GitHub' })
            .children(GithubIcon(h))
        )
    ),
    h.img
      .class('profile')
      .attrs({ src: owner.photo, alt: fullName, width: '190', height: '190' })
  );
};
