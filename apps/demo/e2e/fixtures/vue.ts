import '@kevincastle/citadel-css';
import { createApp, defineComponent, h, ref } from 'vue';
import { Block, Button, IconButton, Modal, SnackbarProvider, Tooltip, useSnackbar } from '@kevincastle/citadel-vue';

// Misma interfaz que react.tsx: las pruebas se ejecutan igual en los dos.
const App = defineComponent(() => {
  const { notify } = useSnackbar();
  const open = ref<'mounted' | 'conditional' | null>(null);
  const reasons = ref<string[]>([]);

  const dialog = (title: string, isOpen: boolean) =>
    h(Modal, {
      open: isOpen,
      title,
      cancelLabel: 'Cancelar',
      confirmLabel: 'Confirmar',
      onRequestClose: (reason: string) => {
        reasons.value.push(reason);
        open.value = null;
      },
    }, {
      default: () => [
        h(Button, { onClick: () => notify('Aviso', { durationMs: Infinity }) }, () => 'Avisar'),
        h(Tooltip, { text: 'Texto de ayuda' }, {
          default: ({ triggerProps }: { triggerProps: Record<string, unknown> }) => h(Button, triggerProps, () => 'Con ayuda'),
        }),
      ],
    });

  return () => [
    h('h1', 'Pruebas'),
    h(Button, { onClick: () => (open.value = 'mounted') }, () => 'Abrir montado'),
    h(Button, { onClick: () => (open.value = 'conditional') }, () => 'Abrir condicional'),
    h(Block, { title: 'Bloque' }, {
      default: () => h(IconButton, { label: 'Icono en el cuerpo' }, () => 'i'),
      footer: () => h(IconButton, { label: 'Icono en el pie' }, () => 'i'),
    }),
    h('p', { 'data-testid': 'reasons' }, reasons.value.join(',')),
    dialog('Montado', open.value === 'mounted'),
    open.value === 'conditional' ? dialog('Condicional', true) : null,
  ];
});

createApp({ render: () => h(SnackbarProvider, null, () => h(App)) }).mount('#app');
