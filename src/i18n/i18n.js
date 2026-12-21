import { createI18n } from 'vue-i18n'
import uz from './uz.json'
import ru from './ru.json'

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('lang') || 'uz',
  fallbackLocale: 'uz',
  messages: {
    uz,
    ru,
  },
})

export default i18n