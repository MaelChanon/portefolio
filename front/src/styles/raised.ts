import { css } from '../../styled-system/css';

/** A soft embossed face, lit from the top left, that presses in when clicked. */
export const raised = css.raw({
  backgroundImage: 'linear-gradient(145deg, {colors.raised.start}, {colors.raised.end})',
  boxShadow: 'raised',
  _active: { boxShadow: 'pressed' },
});
