import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { InputText } from '../src';

describe('InputText (Vue)', () => {
  it('pulsar la etiqueta enfoca el campo correcto aunque haya varias instancias', async () => {
    render(
      defineComponent(() => () => [
        h(InputText, { label: 'Nombre del espacio' }),
        h(InputText, { label: 'Correo' }),
      ]),
    );
    await userEvent.click(screen.getByText('Correo'));
    expect(screen.getByRole('textbox', { name: 'Correo' })).toHaveFocus();
    await userEvent.click(screen.getByText('Nombre del espacio'));
    expect(screen.getByRole('textbox', { name: 'Nombre del espacio' })).toHaveFocus();
  });

  it('vincula ayuda y error con aria-describedby y marca aria-invalid', () => {
    render(InputText, {
      props: {
        label: 'Nombre del espacio',
        hint: 'Visible en el resumen',
        error: 'Escribe un nombre para tu espacio',
        modelValue: 'Taller',
      },
      attrs: { 'aria-describedby': 'externa' },
    });
    const input = screen.getByRole('textbox', { name: 'Nombre del espacio' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/Visible en el resumen/);
    expect(input).toHaveAccessibleDescription(/Escribe un nombre para tu espacio/);
    expect(input.getAttribute('aria-describedby')?.split(' ')[0]).toBe('externa');
    expect(input).toHaveValue('Taller');
  });

  it('v-model recibe el texto sin transformar', async () => {
    const value = ref('');
    render(
      defineComponent(() => () =>
        h(InputText, {
          label: 'Nombre',
          modelValue: value.value,
          'onUpdate:modelValue': (v: string) => (value.value = v),
        }),
      ),
    );
    await userEvent.type(screen.getByRole('textbox'), ' Hola ');
    expect(value.value).toBe(' Hola ');
  });

  it('class va al contenedor y los demás atributos al input', () => {
    const { container } = render(InputText, {
      props: { label: 'Nombre' },
      attrs: { class: 'mi-clase', placeholder: 'Ej. Taller', autocomplete: 'off' },
    });
    expect(container.querySelector('.ds-field')).toHaveClass('mi-clase');
    const input = screen.getByRole('textbox');
    expect(input).not.toHaveClass('mi-clase');
    expect(input).toHaveAttribute('placeholder', 'Ej. Taller');
  });

  it('readonly se puede enfocar y no cambia', async () => {
    render(InputText, { props: { label: 'Nombre', readonly: true, modelValue: 'Fijo' } });
    const input = screen.getByRole('textbox');
    await userEvent.tab();
    expect(input).toHaveFocus();
    await userEvent.type(input, 'x');
    expect(input).toHaveValue('Fijo');
  });
});

describe('InputText (Vue) · expose', () => {
  it('expone focus()', async () => {
    const field = ref<{ focus: () => void }>();
    render(defineComponent(() => () => h(InputText, { label: 'Nombre', ref: field })));
    field.value?.focus();
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
  });
});
