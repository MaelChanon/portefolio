import { Head } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Schema } from 'effect';
import { css } from '../../styled-system/css';
import { portfolio } from '../data/Portfolio.ts';
import { Presentation } from './Presentation.ts';
import { Projects } from './Projects.ts';
import { Timeline } from './Timeline.ts';

const page = css({ width: '100%', maxWidth: '1080px' });

/** The whole page, built from the content of `portfolio.json`. */
export const Portfolio = Html.component({
  name: 'Portfolio',
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: {},
  head: () => [Head.title(`${portfolio.owner.firstName} ${portfolio.owner.lastName}`)],
  view: (h) =>
    h.main
      .class(page)
      .children(
        Presentation(h, portfolio.owner),
        Projects(h, { props: { projects: portfolio.projects } }),
        Timeline(h, { props: { experiences: portfolio.experiences } })
      ),
});
