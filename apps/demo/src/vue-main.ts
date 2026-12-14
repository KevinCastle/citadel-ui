import '@mi-ds/css';
import './demo.css';
import { createApp, h } from 'vue';
import { SnackbarProvider } from '@mi-ds/vue';
import App from './VueApp.vue';

createApp({ render: () => h(SnackbarProvider, null, () => h(App)) }).mount('#app');
