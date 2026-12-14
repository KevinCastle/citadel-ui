import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { vi } from 'vitest';
import { InputSelect, InputTextArea } from '../src';

const days = [
  { value: 'mon', label: 'Lunes' },
  { value: 'fri', label: 'Viernes' },
  { value: 'sun', label: 'Domingo', disabled: true },
];

describe('InputTextArea (Vue)', () => {
  it('conserva saltos de línea y Enter no envía el formulario', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    const value = ref('');
    render(defineComponent(() => () =>
      h('form', { onSubmit }, [
        h(InputTextArea, { label: 'Nota para el resumen', modelValue: value.value, 'onUpdate:modelValue': (v: string) => (value.value = v) }),
      ]),
    ));
    await userEvent.type(screen.getByRole('textbox', { name: 'Nota para el resumen' }), 'Uno{Enter}{Enter}Dos');
    expect(value.value).toBe('Uno\n\nDos');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('3 filas por defecto y mismo contrato de ayuda y error', () => {
    render(InputTextArea, { props: { label: 'Nota', hint: 'Texto plano', error: 'Demasiado larga' } });
    const area = screen.getByRole('textbox', { name: 'Nota' });
    expect(area).toHaveAttribute('rows', '3');
    expect(area).toHaveAttribute('aria-invalid', 'true');
    expect(area).toHaveAccessibleDescription('Texto plano Demasiado larga');
  });
});

describe('InputSelect (Vue)', () => {
  it('emite la clave una sola vez y null con la opción inicial (que no satisface required)', async () => {
    const updates: Array<string | null> = [];
    const value = ref<string | null>(null);
    render(defineComponent(() => () =>
      h(InputSelect, {
        label: 'Día de entrega', options: days, required: true, modelValue: value.value,
        'onUpdate:modelValue': (v: string | null) => { updates.push(v); value.value = v; },
      }),
    ));
    const select = screen.getByRole('combobox', { name: 'Día de entrega' });
    expect(select).toBeInvalid();
    await userEvent.selectOptions(select, 'Viernes');
    expect(updates).toEqual(['fri']);
    expect(select).toBeValid();
    await userEvent.selectOptions(select, 'Selecciona una opción');
    expect(updates).toEqual(['fri', null]);
    expect(select).toBeInvalid();
  });

  it('respeta opciones deshabilitadas', () => {
    render(InputSelect, { props: { label: 'Día', options: days } });
    expect(screen.getByRole('option', { name: 'Domingo' })).toBeDisabled();
  });
});
