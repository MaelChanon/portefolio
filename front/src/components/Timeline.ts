import { UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Accordion, AccordionItem } from '@effect/ui-kit';
import { Experience } from '@portefolio/shared';
import { Schema } from 'effect';
import { css, cva } from '../../styled-system/css';
import { ChevronIcon } from './icons.ts';

const timeline = css({
  display: 'flex',
  flexDirection: 'column',
  padding: '6px 16px',
  marginBottom: '5rem',
});

// Three columns (dates, line, content) whose sides alternate; on phones the line
// moves to the left with the dates above the content.
const timelineItem = css({
  display: 'grid',
  gridTemplateColumns: { base: '1fr auto 1fr', mdDown: 'auto 1fr' },
  minHeight: '70px',
});

const timelineDates = cva({
  base: {
    gridRow: '1',
    gridColumn: { mdDown: '2' },
    padding: '6px 16px',
    color: 'fg.muted',
  },
  variants: {
    side: {
      start: { gridColumn: '1', textAlign: { base: 'right', mdDown: 'left' } },
      end: { gridColumn: '3', textAlign: 'left' },
    },
  },
});

const timelineContent = cva({
  base: {
    gridRow: { base: '1', mdDown: '2' },
    gridColumn: { mdDown: '2' },
    padding: '6px 16px',
  },
  variants: {
    side: {
      start: { gridColumn: '1' },
      end: { gridColumn: '3' },
    },
  },
});

const timelineSeparator = css({
  gridColumn: { base: '2', mdDown: '1' },
  gridRow: { base: '1', mdDown: '1 / span 2' },
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
});

const timelineDot = css({ margin: '11.5px 0', lineHeight: '0' });

const timelineLogo = css({ width: '30px', height: '30px', objectFit: 'contain' });

const timelineConnector = css({ flexGrow: '1', width: '2px', backgroundColor: 'line' });

const experienceHeader = css({
  borderRadius: '16px',
  backgroundColor: 'panel',
  boxShadow: 'floating',
  backdropFilter: 'blur(10.9px)',
  borderWidth: '1px',
  borderColor: 'panel.border',
});

const experienceTrigger = css({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '1rem',
  padding: '12px 16px',
  color: 'fg.strong',
  fontSize: '1rem',
  fontWeight: '700',
  textAlign: 'left',
  cursor: 'pointer',
  _focusVisible: {
    outline: '2px solid {colors.accent}',
    outlineOffset: '2px',
    borderRadius: '16px',
  },
  '&[data-panel-open] > svg': { transform: 'rotate(180deg)' },
});

const currentExperienceTitle = css({ color: 'accent' });

const experiencePanel = css({
  height: 'var(--accordion-panel-height)',
  overflow: 'hidden',
  transition: 'height 0.25s ease',
  '&[data-starting-style], &[data-ending-style]': { height: '0' },
});

const experienceDescription = css({ padding: '12px 16px', fontSize: '1.1rem' });

export const TimelineMessage = UiSchema.TaggedEnum({
  ToggledExperiences: { open: Schema.Array(Schema.String) },
});

/**
 * The experiences, most recent first, on an alternating timeline. Each
 * description folds away; only the most recent one starts open.
 */
export const Timeline = Html.component({
  name: 'Timeline',
  props: Schema.Struct({ experiences: Schema.Array(Experience) }),
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: TimelineMessage,
}).make({
  init: ($) => ({ open: $.props.experiences.slice(0, 1).map((experience) => String(experience.id)) }),
  update: {
    ToggledExperiences: ($, { open }) => $.evolve({ open }),
  },
  view: (h, model) =>
    Accordion(h, {
      props: { value: model.open, multiple: true },
      onEmit: { Toggled: ({ value }) => TimelineMessage.ToggledExperiences({ open: value }) },
      view: (accordion) =>
        accordion.root(h.div.class(timeline)).children(
          h.props.experiences.map((experience, index) => {
            // Odd rows put the dates on the right and the content on the left.
            const side = index % 2 === 0 ? 'start' : 'end';
            const contentSide = index % 2 === 0 ? 'end' : 'start';
            const isLast = index === h.props.experiences.length - 1;
            return AccordionItem(h, {
              key: String(experience.id),
              props: { value: String(experience.id), index },
              view: (item) =>
                item.root(h.div.class(timelineItem)).children(
                  h.div
                    .class(timelineDates({ side }))
                    .children(
                      `${experience.startDate.getFullYear()} - ${experience.endDate.getFullYear()}`
                    ),
                  h.div
                    .class(timelineSeparator)
                    .children(
                      h.span
                        .class(timelineDot)
                        .children(
                          h.img.class(timelineLogo).attrs({
                            src: experience.logo,
                            alt: experience.company,
                            width: '30',
                            height: '30',
                          })
                        ),
                      !isLast && h.span.class(timelineConnector)
                    ),
                  h.div
                    .class(timelineContent({ side: contentSide }))
                    .children(
                      item
                        .header(h.h3.class(experienceHeader))
                        .children(
                          item
                            .trigger(h.button.class(experienceTrigger).attr('type', 'button'))
                            .children(h.span.class(index === 0 && currentExperienceTitle).children(experience.title), ChevronIcon(h))
                        ),
                      item.panel(h.div.class(experiencePanel))?.children(h.p.class(experienceDescription).children(experience.description))
                    )
                ),
            });
          })
        ),
    }),
});
