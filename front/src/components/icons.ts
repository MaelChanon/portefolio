import type { Html } from '@effect/ui/html';
import { css } from '../../styled-system/css';

// Icons draw in currentColor, so the link or button around them sets their color.

const githubIcon = css({
  width: '30px',
  height: '30px',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.5px',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

const linkedinIcon = css({ width: '20px', height: '20px', fill: 'currentColor' });

const chevronIcon = css({
  width: '24px',
  height: '24px',
  flexShrink: '0',
  fill: 'currentColor',
  transition: 'transform 0.2s',
});

export const GithubIcon = <M>(h: Html.H<M>) =>
  h.svg
    .class(githubIcon)
    .attrs({ viewBox: '0 0 19.05 20.31', 'aria-hidden': 'true' })
    .children(
      h.path.attr(
        'd',
        'M7.26 16.34c-4.11 1.23-4.11-2.06-5.76-2.47M13 18.81V15.62a2.78 2.78 0 0 0-.77-2.15c2.59-.28 5.3-1.26 5.3-5.76a4.46 4.46 0 0 0-1.23-3.08 4.18 4.18 0 0 0-.08-3.11s-1-.29-3.22 1.22a11 11 0 0 0-5.76 0C5 1.23 4 1.52 4 1.52A4.18 4.18 0 0 0 4 4.63 4.48 4.48 0 0 0 2.73 7.74c0 4.46 2.72 5.44 5.31 5.76a2.8 2.8 0 0 0-.78 2.12v3.19'
      )
    );

export const LinkedInIcon = <M>(h: Html.H<M>) =>
  h.svg
    .class(linkedinIcon)
    .attrs({ viewBox: '0 0 310 310', 'aria-hidden': 'true' })
    .children(
      h.path.attr(
        'd',
        'M72.16,99.73H9.927c-2.762,0-5,2.239-5,5v199.928c0,2.762,2.238,5,5,5H72.16c2.762,0,5-2.238,5-5V104.73C77.16,101.969,74.922,99.73,72.16,99.73z'
      ),
      h.path.attr(
        'd',
        'M41.066,0.341C18.422,0.341,0,18.743,0,41.362C0,63.991,18.422,82.4,41.066,82.4c22.626,0,41.033-18.41,41.033-41.038C82.1,18.743,63.692,0.341,41.066,0.341z'
      ),
      h.path.attr(
        'd',
        'M230.454,94.761c-24.995,0-43.472,10.745-54.679,22.954V104.73c0-2.761-2.238-5-5-5h-59.599c-2.762,0-5,2.239-5,5v199.928c0,2.762,2.238,5,5,5h62.097c2.762,0,5-2.238,5-5v-98.918c0-33.333,9.054-46.319,32.29-46.319c25.306,0,27.317,20.818,27.317,48.034v97.204c0,2.762,2.238,5,5,5H305c2.762,0,5-2.238,5-5V194.995C310,145.43,300.549,94.761,230.454,94.761z'
      )
    );

export const ChevronIcon = <M>(h: Html.H<M>) =>
  h.svg
    .class(chevronIcon)
    .attrs({ viewBox: '0 0 24 24', 'aria-hidden': 'true' })
    .children(h.path.attr('d', 'M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z'));
