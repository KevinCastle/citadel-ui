import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h, ref } from 'vue';
import { CheckBox, RadioButton, RadioGroup } from '../src';

describe('CheckBox (Vue)', () => {
  it('etiqueta y Espacio producen una transición por activación', async () => {
    const updates: boolean[] = [];
    render(CheckBox, { props: { label: 'Incluir tareas terminadas', 'onUpdate:modelValue': (v: boolean) => updates.push(v) } });
    await userEvent.click(screen.getByText('Incluir tareas terminadas'));
    expect(updates).toEqual([true]);
    screen.getByRole('checkbox').focus();
    await userEvent.keyboard(' ');
    expect(updates).toEqual([true, false]);
  });

  it('mixed: expone el estado mixto y la primera activación solicita true', async () => {
    const updates: boolean[] = [];
    render(CheckBox, { props: { label: 'Todas', mixed: true, modelValue: true, 'onUpdate:modelValue': (v: boolean) => updates.push(v) } });
    const box = screen.getByRole('checkbox', { name: 'Todas' }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box).toBePartiallyChecked();
    await userEvent.click(box);
    expect(box.checked).toBe(true);
    expect(updates.every((v) => v === true)).toBe(true);
  });

  it('deshabilitada conserva el valor y no emite', async () => {
    const updates: boolean[] = [];
    render(CheckBox, { props: { label: 'X', disabled: true, modelValue: true, 'onUpdate:modelValue': (v: boolean) => updates.push(v) } });
    await userEvent.click(screen.getByRole('checkbox'));
    expect(updates).toEqual([]);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });
});

describe('RadioGroup / RadioButton (Vue)', () => {
  function length(legend: string, updates: string[] = []) {
    const value = ref<string | null>('brief');
    return () =>
      h(RadioGroup, {
        legend, modelValue: value.value,
        'onUpdate:modelValue': (v: string | null) => { if (v) updates.push(v); value.value = v; },
      }, () => [h(RadioButton, { value: 'brief', label: 'Breve' }), h(RadioButton, { value: 'detailed', label: 'Detallada' })]);
  }

  it('el grupo tiene nombre y nunca hay dos opciones marcadas', async () => {
    render(defineComponent(() => length('Extensión del resumen')));
    expect(screen.getByRole('group', { name: 'Extensión del resumen' })).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText('Detallada'));
    expect(screen.getByLabelText('Detallada')).toBeChecked();
    expect(screen.getByLabelText('Breve')).not.toBeChecked();
  });

  it('flechas cambian de opción y emiten una vez', async () => {
    const updates: string[] = [];
    render(defineComponent(() => length('Extensión', updates)));
    screen.getByLabelText('Breve').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(updates).toEqual(['detailed']);
  });

  it('dos grupos en la misma pantalla son independientes', async () => {
    const a = length('Grupo A');
    const b = length('Grupo B');
    render(defineComponent(() => () => [a(), b()]));
    const [da, db] = screen.getAllByLabelText('Detallada') as HTMLInputElement[];
    expect(da!.name).not.toBe(db!.name);
    await userEvent.click(da!);
    expect(da).toBeChecked();
    expect(db).not.toBeChecked();
    expect(screen.getAllByLabelText('Breve')[1]).toBeChecked();
  });
});
