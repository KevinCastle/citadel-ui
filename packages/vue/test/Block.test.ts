import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h } from 'vue';
import { Block, InputText } from '../src';

describe('Block (Vue)', () => {
  it('con título es una región etiquetada por su encabezado', () => {
    render(Block, { props: { title: 'Contenido del resumen' }, slots: { default: 'x' } });
    expect(screen.getByRole('region', { name: 'Contenido del resumen' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Contenido del resumen' })).toBeInTheDocument();
  });

  it('respeta el nivel de encabezado de la página', () => {
    render(Block, { props: { title: 'Ajustes', headingLevel: 3 }, slots: { default: 'x' } });
    expect(screen.getByRole('heading', { level: 3, name: 'Ajustes' })).toBeInTheDocument();
  });

  it('sin título es un div sin rol', () => {
    const { container } = render(Block, { slots: { default: 'x' } });
    expect(container.firstElementChild?.tagName).toBe('DIV');
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('no introduce una parada de Tab: llega directo al primer control', async () => {
    render(
      defineComponent(() => () =>
        h(Block, { title: 'Contenido' }, {
          default: () => h(InputText, { label: 'Nombre' }),
          footer: () => h('span', 'pie'),
        }),
      ),
    );
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
  });
});
