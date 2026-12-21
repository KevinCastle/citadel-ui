import { Children, cloneElement, isValidElement, useEffect, useId, type ReactElement } from 'react';
import * as tooltip from '@zag-js/tooltip';
import { mergeProps, normalizeProps, useMachine } from '@zag-js/react';
import { keepDialogOnEscape } from '@kevincastle/citadel-core';
import { joinIds } from './utils';

export interface TooltipProps {
  /** Solo texto: sin enlaces ni botones dentro. */
  text: string;
  /** Posición preferida. Si no cabe, se recoloca para seguir legible. */
  placement?: 'auto' | 'above' | 'below';
  /** El disparador: un único elemento enfocable con nombre propio. */
  children: ReactElement;
  /** Retraso al abrir con puntero (ms). Con teclado se abre al recibir el foco. */
  openDelay?: number;
}

/**
 * Explicación breve para un control que ya se entiende. Comportamiento de @zag-js/tooltip:
 * foco y hover, se mantiene al mover el puntero a la burbuja, Escape la oculta.
 */
export function Tooltip({ text, placement = 'auto', children, openDelay = 300 }: TooltipProps) {
  const child = Children.only(children);
  if (!isValidElement<Record<string, unknown>>(child)) throw new Error('Tooltip necesita un único elemento como disparador.');
  const childId = typeof child.props.id === 'string' ? child.props.id : undefined;

  const service = useMachine(tooltip.machine, {
    id: useId(),
    ids: childId ? { trigger: childId } : undefined,
    openDelay,
    closeDelay: 150,
    interactive: true,
    // fixed: un contenedor con desplazamiento (p. ej. el Modal) no la recorta
    positioning: { strategy: 'fixed', placement: placement === 'below' ? 'bottom' : 'top', gutter: 8 },
  });
  const api = tooltip.connect(service, normalizeProps);

  // Dentro de un modal, Escape cierra primero la ayuda
  const { open } = api;
  useEffect(() => (open ? keepDialogOnEscape(document) : undefined), [open]);

  const triggerProps = api.getTriggerProps();
  const merged = mergeProps(child.props, triggerProps) as Record<string, unknown>;
  // No borrar descripciones previas del control
  merged['aria-describedby'] = joinIds(
    child.props['aria-describedby'] as string | undefined,
    triggerProps['aria-describedby'] as string | undefined,
  );

  return (
    <>
      {cloneElement(child, merged)}
      <div {...api.getPositionerProps()} className="ds-tooltip-positioner">
        <div {...api.getContentProps()} className="ds-tooltip">
          {text}
        </div>
      </div>
    </>
  );
}
