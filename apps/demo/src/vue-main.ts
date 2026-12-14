import '@kevincastle/citadel-css';
import './demo.css';
import { createApp, h } from 'vue';
import { SnackbarProvider } from '@kevincastle/citadel-vue';
import App from './VueApp.vue';

createApp({ render: () => h(SnackbarProvider, null, () => h(App)) }).mount('#app');
