import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Block, InputText } from '../src';

describe('Block', () => {
  it('con título es una región etiquetada por su encabezado', () => {
    render(<Block title="Contenido del resumen">x</Block>);
    expect(screen.getByRole('region', { name: 'Contenido del resumen' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Contenido del resumen' })).toBeInTheDocument();
  });

  it('respeta el nivel de encabezado de la página', () => {
    render(<Block title="Ajustes" headingLevel={3}>x</Block>);
    expect(screen.getByRole('heading', { level: 3, name: 'Ajustes' })).toBeInTheDocument();
  });

  it('sin título es un div sin rol', () => {
    const { container } = render(<Block>x</Block>);
    expect(container.firstElementChild?.tagName).toBe('DIV');
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('no introduce una parada de Tab: llega directo al primer control', async () => {
    render(
      <Block title="Contenido" footer={<span>pie</span>}>
        <InputText label="Nombre" />
      </Block>,
    );
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
  });
});
