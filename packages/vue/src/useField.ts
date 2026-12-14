// Contrato compartido de etiqueta + ayuda + error para InputText, InputTextArea e InputSelect.
import { computed, useAttrs, useId, useSlots } from 'vue';
import { joinIds } from './utils';

export function useField(prefix: string, props: { id?: string; hint?: string; error?: string }) {
  const attrs = useAttrs();
  const slots = useSlots();
  const autoId = useId();

  const controlId = computed(() => props.id ?? `ds-${prefix}-${autoId}`);
  const hasHint = computed(() => Boolean(props.hint || slots.hint));
  const hasError = computed(() => Boolean(props.error || slots.error));
  const hintId = computed(() => (hasHint.value ? `${controlId.value}-hint` : undefined));
  const errorId = computed(() => (hasError.value ? `${controlId.value}-error` : undefined));

  /** `class` y `style` van al contenedor. */
  const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
  /** El resto de atributos y listeners, al control, junto con los IDs y aria-*. */
  const controlAttrs = computed(() => {
    const { class: _class, style: _style, 'aria-describedby': describedBy, ...rest } = attrs;
    return {
      ...rest,
      id: controlId.value,
      'aria-invalid': hasError.value || undefined,
      'aria-describedby': joinIds(describedBy as string | undefined, hintId.value, errorId.value),
    };
  });

  return { controlId, hintId, errorId, hasHint, hasError, rootAttrs, controlAttrs };
}

/** Separa `class`/`style` (para el contenedor) del resto (para el control). */
export function useSplitAttrs() {
  const attrs = useAttrs();
  const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
  const controlAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
  });
  return { rootAttrs, controlAttrs };
}
