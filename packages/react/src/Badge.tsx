import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from './utils';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** El texto debe entenderse sin el color. */
  tone?: 'neutral' | 'positive' | 'attention';
}

/** Estado breve. Informativo: no es enfocable ni anuncia cambios por sí solo. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', className, children, ...rest },
  ref,
) {
  return (
    <span {...rest} ref={ref} className={cx('ds-badge', className)} data-tone={tone}>
      {children}
    </span>
  );
});
