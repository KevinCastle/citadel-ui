import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { vi } from 'vitest';
import { CheckBox, RadioButton, RadioGroup } from '../src';

describe('CheckBox', () => {
  it('etiqueta y Espacio producen una transición por activación', async () => {
    const onCheckedChange = vi.fn();
    render(<CheckBox label="Incluir tareas terminadas" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox', { name: 'Incluir tareas terminadas' });
    await userEvent.click(screen.getByText('Incluir tareas terminadas'));
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    box.focus();
    await userEvent.keyboard(' ');
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it('mixed: expone el estado mixto y la primera activación solicita true', async () => {
    const onCheckedChange = vi.fn();
    render(<CheckBox label="Todas" mixed checked onChange={() => {}} onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox', { name: 'Todas' }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box).toBePartiallyChecked();
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('deshabilitada conserva el valor y no emite', async () => {
    const onCheckedChange = vi.fn();
    render(<CheckBox label="X" disabled defaultChecked onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).toBeChecked();
  });
});

describe('RadioGroup / RadioButton', () => {
  function Length({ legend, onValueChange }: { legend: string; onValueChange?: (v: string) => void }) {
    const [v, setV] = useState<string | null>('brief');
    return (
      <RadioGroup legend={legend} value={v} onValueChange={(x) => { setV(x); onValueChange?.(x); }}>
        <RadioButton value="brief" label="Breve" />
        <RadioButton value="detailed" label="Detallada" />
      </RadioGroup>
    );
  }

  it('el grupo tiene nombre y nunca hay dos opciones marcadas', async () => {
    render(<Length legend="Extensión del resumen" />);
    const group = screen.getByRole('group', { name: 'Extensión del resumen' });
    expect(group).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Detallada'));
    expect(screen.getByLabelText('Detallada')).toBeChecked();
    expect(screen.getByLabelText('Breve')).not.toBeChecked();
  });

  it('flechas cambian de opción y emiten una vez', async () => {
    const onValueChange = vi.fn();
    render(<Length legend="Extensión" onValueChange={onValueChange} />);
    screen.getByLabelText('Breve').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith('detailed');
  });

  it('dos grupos en la misma pantalla son independientes', async () => {
    render(
      <>
        <Length legend="Grupo A" />
        <Length legend="Grupo B" />
      </>,
    );
    const [a, b] = screen.getAllByLabelText('Detallada') as HTMLInputElement[];
    expect(a!.name).not.toBe(b!.name);
    await userEvent.click(a!);
    expect(a).toBeChecked();
    expect(b).not.toBeChecked();
    expect(screen.getAllByLabelText('Breve')[1]).toBeChecked();
  });
});
