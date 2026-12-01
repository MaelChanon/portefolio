import { UiSchema } from '@effect/ui';
import { Html } from '@effect/ui/html';
import { Accordion, AccordionItem } from '@effect/ui-kit';
import { Experience } from '@portefolio/shared';
import { Schema } from 'effect';
import { ChevronIcon } from './icons.ts';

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
        accordion.root(h.div.class('timeline')).children(
          h.props.experiences.map((experience, index) =>
            AccordionItem(h, {
              key: String(experience.id),
              props: { value: String(experience.id), index },
              view: (item) =>
                item.root(h.div.class('timeline-item', index === 0 && 'timeline-item--current')).children(
                  h.div
                    .class('timeline-dates')
                    .children(
                      `${experience.startDate.getFullYear()} - ${experience.endDate.getFullYear()}`
                    ),
                  h.div
                    .class('timeline-separator')
                    .children(
                      h.span
                        .class('timeline-dot')
                        .children(
                          h.img.attrs({
                            src: experience.logo,
                            alt: experience.company,
                            width: '30',
                            height: '30',
                          })
                        ),
                      h.span.class('timeline-connector')
                    ),
                  h.div
                    .class('timeline-content')
                    .children(
                      item
                        .header(h.h3.class('experience-header'))
                        .children(
                          item
                            .trigger(h.button.class('experience-trigger').attr('type', 'button'))
                            .children(h.span.class('experience-title').children(experience.title), ChevronIcon(h))
                        ),
                      item.panel(h.div.class('experience-panel'))?.children(h.p(experience.description))
                    )
                ),
            })
          )
        ),
    }),
});
