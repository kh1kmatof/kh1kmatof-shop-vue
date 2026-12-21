<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const currentYear = new Date().getFullYear()

const socialLinks = [
  {
    name: 'GitHub',
    href: 'https://github.com/kh1kmatof',
    bg: '#181717',
    path: 'M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
  },
  {
    name: 'Telegram',
    href: 'https://t.me/kh1kmatof',
    bg: '#229ED9',
    path: 'M21.94 4.34a1 1 0 0 0-1.07-.15L2.78 11.42a1 1 0 0 0 .06 1.88l4.53 1.52 1.76 5.36a.75.75 0 0 0 1.27.27l2.58-2.63 4.6 3.38a1 1 0 0 0 1.57-.6l3.08-15.17a1 1 0 0 0-.29-1.09ZM9.5 14.37l7.9-4.96-6.25 6.4-.24 2.66-1.41-4.1Z',
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/kh1kmatof',
    bg: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-.75a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z',
  },
]
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer_top">
        <div class="footer_col">
          <h4 class="footer_title">{{ t('footer.about') }}</h4>
          <ul class="footer_list">
            <li><RouterLink to="/category" class="footer_link">{{ t('footer.allCategories') }}</RouterLink></li>
            <li><RouterLink to="/profile" class="footer_link">{{ t('footer.pickupPoints') }}</RouterLink></li>
            <li><a href="https://github.com/kh1kmatof" target="_blank" rel="noopener noreferrer" class="footer_link">{{ t('footer.vacancies') }}</a></li>
          </ul>
        </div>

        <div class="footer_col">
          <h4 class="footer_title">{{ t('footer.forUsers') }}</h4>
          <ul class="footer_list">
            <li><RouterLink to="/favourites" class="footer_link">{{ t('footer.favourites') }}</RouterLink></li>
            <li><RouterLink to="/basket" class="footer_link">{{ t('footer.basket') }}</RouterLink></li>
            <li><a href="https://t.me/kh1kmatof" target="_blank" rel="noopener noreferrer" class="footer_link">{{ t('footer.contactUs') }}</a></li>
          </ul>
        </div>

        <div class="footer_col">
          <h4 class="footer_title">{{ t('footer.forSellers') }}</h4>
          <ul class="footer_list">
            <li><a href="https://github.com/kh1kmatof" target="_blank" rel="noopener noreferrer" class="footer_link">{{ t('footer.sellOnMarket') }}</a></li>
            <li><a href="https://github.com/kh1kmatof" target="_blank" rel="noopener noreferrer" class="footer_link">{{ t('footer.sellerCabinet') }}</a></li>
            <li><a href="https://github.com/kh1kmatof" target="_blank" rel="noopener noreferrer" class="footer_link">{{ t('footer.openPickup') }}</a></li>
          </ul>
        </div>

        <div class="footer_col footer_col_right">
          <h4 class="footer_title">{{ t('footer.downloadApp') }}</h4>
          <div class="app_links">
            <a href="#" class="app_btn" @click.prevent>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83ZM15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.05.62-2.72 1.4-.6.69-1.12 1.79-.98 2.85 1.04.08 2.1-.53 2.74-1.31Z" />
              </svg>
              <span>AppStore</span>
            </a>

            <a href="#" class="app_btn" @click.prevent>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                <path fill="#00F076" d="M3.6 2.3a1.2 1.2 0 0 0-.6 1.05v17.3c0 .46.25.84.6 1.05l9.5-9.7L3.6 2.3Z" />
                <path fill="#FFCE00" d="m16.7 15.6-3.6-3.6 3.6-3.6 4.1 2.35c.72.41.72 1.44 0 1.85l-4.1 3Z" />
                <path fill="#F44336" d="M16.7 15.6 13.1 12l-9.5 9.7c.36.22.82.24 1.23 0l11.87-6.1Z" />
                <path fill="#2196F3" d="M16.7 8.4 4.83 2.3c-.41-.24-.87-.22-1.23 0L13.1 12l3.6-3.6Z" />
              </svg>
              <span>Google Play</span>
            </a>
          </div>

          <h4 class="footer_title social_heading">{{ t('footer.socialsTitle') }}</h4>
          <div class="social_row">
            <a
              v-for="social in socialLinks"
              :key="social.name"
              :href="social.href"
              target="_blank"
              rel="noopener noreferrer"
              class="social_btn"
              :style="{ background: social.bg }"
              :aria-label="social.name"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#ffffff">
                <path :d="social.path" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div class="footer_bottom">
        <div class="legal_links">
          <a href="#" class="legal_link" @click.prevent>{{ t('footer.privacyPolicy') }}</a>
          <a href="#" class="legal_link" @click.prevent>{{ t('footer.userAgreement') }}</a>
        </div>

        <p class="copyright">
          {{ t('footer.copyright', { year: currentYear }) }}
        </p>
      </div>
    </div>

    <div class="kh1kmatof_sign">
      <p>
        by
        <a
          href="https://github.com/kh1kmatof"
          target="_blank"
          rel="noopener noreferrer"
          class="kh1kmatof_brand"
        >
          kh1kmatof
        </a>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: #ffffff;
  border-top: 1px solid #f0f2f5;
  padding-top: 40px;
  margin-top: 40px;
}

.footer_top {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  padding-bottom: 36px;
}

.footer_title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--main-black);
  margin-bottom: 14px;
}

.footer_list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.footer_link {
  font-size: 13px;
  color: var(--main-gray);
  transition: color 0.15s ease;
}

.footer_link:hover {
  color: var(--main-color);
}

.app_links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.app_btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: 8px;
  background: #f2f4f7;
  color: var(--main-black);
  font-size: 13px;
  font-weight: 500;
  transition: background 0.15s ease;
}

.app_btn:hover {
  background: var(--main-blue);
}

.social_heading {
  margin-bottom: 10px;
}

.social_row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.social_btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, opacity 0.15s ease;
}

.social_btn:hover {
  transform: translateY(-2px);
  opacity: 0.9;
}

.footer_bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px 0;
  border-top: 1px solid #e5e7eb;
}

.legal_links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.legal_link {
  font-size: 13px;
  font-weight: 500;
  color: var(--main-black);
  transition: color 0.15s ease;
}

.legal_link:hover {
  color: var(--main-color);
}

.copyright {
  font-size: 12px;
  color: var(--main-gray);
}

.kh1kmatof_sign {
  width: 100%;
  padding: 10px 0 18px;
  text-align: center;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);
  letter-spacing: 0.5px;
}

.kh1kmatof_brand {
  color: var(--main-black);
  font-weight: 600;
  opacity: 0.75;
  transition: color 0.2s ease, opacity 0.2s ease;
}

.kh1kmatof_brand:hover {
  color: var(--main-color);
  opacity: 1;
}

/* Tablet & Mobile: space for fixed BottomNav */
@media (max-width: 1024px) {
  .footer {
    padding-bottom: 66px;
  }

  .footer_top {
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }
}

@media (max-width: 480px) {
  .footer {
    padding-top: 28px;
    margin-top: 24px;
    padding-bottom: 64px;
  }

  .footer_top {
    grid-template-columns: 1fr;
    gap: 20px;
    padding-bottom: 24px;
  }

  .footer_bottom {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
