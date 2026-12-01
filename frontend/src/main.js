import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router';
import { reveal } from './plugins/reveal';
import './plugins/chart';
import './styles/base.css';

createApp(App).use(createPinia()).use(router).directive('reveal', reveal).mount('#app');
