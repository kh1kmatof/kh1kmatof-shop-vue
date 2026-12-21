import './assets/styles/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import i18n from './i18n/i18n' // 1. Import qilamiz

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n) // 2. Ulaymiz

app.mount('#app')