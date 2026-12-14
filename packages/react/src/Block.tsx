import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from './utils';

export interface BlockProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Con título, el bloque es una `section` etiquetada por su encabezado; sin título, un `div`. */
  title?: ReactNode;
  /** Nivel del encabezado según la página que contiene el bloque. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  footer?: ReactNode;
}

export const Block = forwardRef<HTMLElement, BlockProps>(function Block(
  { title, headingLevel = 2, footer, className, children, ...rest },
  ref,
) {
  const autoId = useId();
  const titleId = `ds-block-${autoId}`;
  const Heading = `h${headingLevel}` as const;
  const Root = title ? 'section' : 'div';

  return (
    <Root
      {...rest}
      ref={ref as never}
      className={cx('ds-block', className)}
      aria-labelledby={title ? titleId : undefined}
    >
      {title && (
        <header className="ds-block__header">
          <Heading className="ds-block__title" id={titleId}>
            {title}
          </Heading>
        </header>
      )}
      <div className="ds-block__body">{children}</div>
      {footer && <footer className="ds-block__footer">{footer}</footer>}
    </Root>
  );
});
