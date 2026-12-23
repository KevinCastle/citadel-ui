// El CSS lo carga vue.html (css-entry.css), para que la página no parpadee sin estilos.
import { createApp, h } from 'vue';
import { SnackbarProvider } from '@kevincastle/citadel-vue';
import App from './VueApp.vue';

createApp({ render: () => h(SnackbarProvider, null, () => h(App)) }).mount('#app');
