<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '../stores/user'
import { useOrdersStore } from '../stores/orders'
import { useFavouritesStore } from '../stores/favourites'
import { useBasketStore } from '../stores/basket'
import { formatLocalizedDate } from '../utils/formatDate'

const { t, tm, locale } = useI18n()
const userStore = useUserStore()
const ordersStore = useOrdersStore()
const favStore = useFavouritesStore()
const basketStore = useBasketStore()

// Active panel: 'settings' | 'reviews' | 'city' | 'pickup' | 'faq'
const activeTab = ref('settings')

// Editable form state
const formName = ref(userStore.profile.name)
const formUsername = ref(userStore.profile.username)
const formPhone = ref(userStore.profile.phone)
const formEmail = ref(userStore.profile.email)
const savedNotice = ref(false)
const clearedNotice = ref(false)

// Collapsible bottom sections (Biz haqimizda / Hamkorlarga)
const openAbout = ref(false)
const openPartners = ref(false)
const openFaqIndex = ref(0)

const avatarLetter = computed(() => {
  const n = (userStore.profile.name || 'K').trim()
  return n.charAt(0).toUpperCase()
})

const faqItems = computed(() => tm('profile.faqList') || [])
const pickupItems = computed(() => tm('profile.pickupList') || [])

const saveSettings = () => {
  userStore.updateProfile({
    name: formName.value.trim() || 'kh1kmatof',
    username: formUsername.value.trim() || '@kh1kmatof',
    phone: formPhone.value.trim(),
    email: formEmail.value.trim(),
  })
  savedNotice.value = true
  setTimeout(() => {
    savedNotice.value = false
  }, 2000)
}

const toggleLang = () => {
  locale.value = locale.value === 'uz' ? 'ru' : 'uz'
  localStorage.setItem('lang', locale.value)
}

const selectRegion = (regionKey) => {
  userStore.setRegion(regionKey)
}

const handleClearLocalData = () => {
  if (!window.confirm(t('profile.clearConfirm'))) return
  basketStore.clearBasket()
  favStore.clearFavourites()
  ordersStore.clearAll()
  clearedNotice.value = true
  setTimeout(() => {
    clearedNotice.value = false
  }, 3000)
}

const formatDate = (dateStr) => formatLocalizedDate(dateStr, locale.value, false)
</script>

<template>
  <main class="profile_page">
    <div class="container">
      <!-- Yo'l ko'rsatkich -->
      <nav class="breadcrumb">
        <RouterLink to="/" class="bc_link">{{ t('nav.home') }}</RouterLink>
        <span class="bc_sep">›</span>
        <span class="bc_current">{{ t('profile.title') }}</span>
      </nav>

      <!-- Profil bosh kartasi -->
      <section class="profile_hero">
        <div class="hero_user">
          <div class="avatar_circle">{{ avatarLetter }}</div>
          <div class="hero_meta">
            <h1 class="hero_name">{{ userStore.profile.name }}</h1>
            <span class="hero_sub">
              {{ userStore.profile.username }} • {{ t(`regions.${userStore.profile.region}`) }}
            </span>
          </div>
        </div>

        <div class="hero_stats">
          <RouterLink to="/orders" class="stat_box">
            <b>{{ ordersStore.orders.length }}</b>
            <span>{{ t('profile.statsOrders') }}</span>
          </RouterLink>
          <RouterLink to="/favourites" class="stat_box">
            <b>{{ favStore.count }}</b>
            <span>{{ t('profile.statsFavourites') }}</span>
          </RouterLink>
          <button type="button" class="stat_box" @click="activeTab = 'reviews'">
            <b>{{ ordersStore.allUserReviews.length }}</b>
            <span>{{ t('profile.statsReviews') }}</span>
          </button>
        </div>
      </section>

      <!-- 2 ustunli asosiy kontent -->
      <div class="profile_layout">
        <!-- Chap menyu (Uzum Kabinet uslubida) -->
        <aside class="profile_menu_col">
          <!-- 1-guruh: Asosiy havolalar -->
          <div class="menu_group">
            <RouterLink to="/orders" class="menu_row">
              <span class="menu_left">
                <BasketIcon class="menu_icon" />
                <span>{{ t('profile.myOrders') }}</span>
              </span>
              <span class="menu_right">
                <span v-if="ordersStore.orders.length" class="row_badge">{{ ordersStore.orders.length }}</span>
                <span class="chevron">›</span>
              </span>
            </RouterLink>

            <RouterLink to="/favourites" class="menu_row">
              <span class="menu_left">
                <FavouriteIcon class="menu_icon" />
                <span>{{ t('profile.favourites') }}</span>
              </span>
              <span class="menu_right">
                <span v-if="favStore.count" class="row_badge fav">{{ favStore.count }}</span>
                <span class="chevron">›</span>
              </span>
            </RouterLink>

            <button
              type="button"
              class="menu_row"
              :class="{ active: activeTab === 'reviews' }"
              @click="activeTab = 'reviews'"
            >
              <span class="menu_left">
                <svg class="menu_icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>{{ t('profile.myReviews') }}</span>
              </span>
              <span class="menu_right">
                <span v-if="ordersStore.allUserReviews.length" class="row_badge">
                  {{ ordersStore.allUserReviews.length }}
                </span>
                <span class="chevron">›</span>
              </span>
            </button>

            <button
              type="button"
              class="menu_row"
              :class="{ active: activeTab === 'city' }"
              @click="activeTab = 'city'"
            >
              <span class="menu_left">
                <LocationIcon class="menu_icon" />
                <span>{{ t('profile.city') }}</span>
              </span>
              <span class="menu_right">
                <span class="row_value">{{ t(`regions.${userStore.profile.region}`) }}</span>
                <span class="chevron">›</span>
              </span>
            </button>

            <button
              type="button"
              class="menu_row"
              :class="{ active: activeTab === 'pickup' }"
              @click="activeTab = 'pickup'"
            >
              <span class="menu_left">
                <svg class="menu_icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                  <line x1="9" x2="9" y1="3" y2="18" />
                  <line x1="15" x2="15" y1="6" y2="21" />
                </svg>
                <span>{{ t('profile.pickupPoints') }}</span>
              </span>
              <span class="chevron">›</span>
            </button>

            <button
              type="button"
              class="menu_row"
              :class="{ active: activeTab === 'settings' }"
              @click="activeTab = 'settings'"
            >
              <span class="menu_left">
                <svg class="menu_icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
                </svg>
                <span>{{ t('profile.settings') }}</span>
              </span>
              <span class="chevron">›</span>
            </button>
          </div>

          <!-- 2-guruh: Yordam va Til -->
          <div class="menu_group">
            <button
              type="button"
              class="menu_row"
              :class="{ active: activeTab === 'faq' }"
              @click="activeTab = 'faq'"
            >
              <span class="menu_left">
                <svg class="menu_icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <path d="M12 17h.01" />
                </svg>
                <span>{{ t('profile.faq') }}</span>
              </span>
              <span class="chevron">›</span>
            </button>

            <a
              href="https://t.me/kh1kmatof"
              target="_blank"
              rel="noopener noreferrer"
              class="menu_row"
            >
              <span class="menu_left">
                <svg class="menu_icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>{{ t('profile.contactUs') }}</span>
              </span>
              <span class="chevron">›</span>
            </a>

            <button type="button" class="menu_row" @click="toggleLang">
              <span class="menu_left">
                <UzbIcon v-if="locale === 'uz'" class="menu_icon" />
                <RusIcon v-else class="menu_icon" />
                <span>{{ t('profile.siteLanguage') }}</span>
              </span>
              <span class="menu_right">
                <span class="row_value">{{ t('nav.lang') }}</span>
                <span class="chevron">›</span>
              </span>
            </button>
          </div>

          <!-- 3-guruh: Biz haqimizda & Hamkorlarga (Accordion) -->
          <div class="menu_group">
            <button type="button" class="menu_row" @click="openAbout = !openAbout">
              <span class="menu_left">
                <span>{{ t('profile.aboutUs') }}</span>
              </span>
              <span class="chevron" :class="{ rotated: openAbout }">⌄</span>
            </button>
            <div v-if="openAbout" class="accordion_body">
              {{ t('profile.aboutText') }}
            </div>

            <button type="button" class="menu_row" @click="openPartners = !openPartners">
              <span class="menu_left">
                <span>{{ t('profile.forPartners') }}</span>
              </span>
              <span class="chevron" :class="{ rotated: openPartners }">⌄</span>
            </button>
            <div v-if="openPartners" class="accordion_body">
              {{ t('profile.partnerText') }}
            </div>
          </div>
        </aside>

        <!-- O'ng panel: Tanlangan bo'lim kontenti -->
        <section class="profile_content_card">
          <!-- 1. Sozlamalar -->
          <div v-if="activeTab === 'settings'" class="panel_section">
            <h2 class="panel_title">{{ t('profile.settings') }}</h2>

            <form class="settings_form" @submit.prevent="saveSettings">
              <div class="form_grid">
                <div class="form_group">
                  <label class="form_label" for="profName">{{ t('profile.name') }}</label>
                  <input id="profName" v-model="formName" type="text" class="form_input" />
                </div>

                <div class="form_group">
                  <label class="form_label" for="profUser">{{ t('profile.username') }}</label>
                  <input id="profUser" v-model="formUsername" type="text" class="form_input" />
                </div>

                <div class="form_group">
                  <label class="form_label" for="profPhone">{{ t('profile.phone') }}</label>
                  <input id="profPhone" v-model="formPhone" type="tel" class="form_input" />
                </div>

                <div class="form_group">
                  <label class="form_label" for="profEmail">{{ t('profile.email') }}</label>
                  <input id="profEmail" v-model="formEmail" type="email" class="form_input" />
                </div>
              </div>

              <div class="form_footer">
                <button type="submit" class="primary_btn">
                  {{ savedNotice ? t('profile.saved') : t('profile.save') }}
                </button>
              </div>
            </form>

            <div class="danger_zone">
              <h3 class="danger_title">{{ t('profile.dangerZone') }}</h3>
              <button type="button" class="danger_btn" @click="handleClearLocalData">
                {{ t('profile.clearLocalData') }}
              </button>
              <p v-if="clearedNotice" class="cleared_msg">{{ t('profile.clearedSuccess') }}</p>
            </div>
          </div>

          <!-- 2. Sharhlarim -->
          <div v-else-if="activeTab === 'reviews'" class="panel_section">
            <h2 class="panel_title">{{ t('profile.myReviews') }}</h2>

            <div v-if="ordersStore.allUserReviews.length === 0" class="empty_panel">
              <p>{{ t('profile.noReviewsYet') }}</p>
              <RouterLink to="/orders" class="primary_btn">{{ t('profile.goToOrders') }}</RouterLink>
            </div>

            <div v-else class="user_reviews_list">
              <article
                v-for="rev in ordersStore.allUserReviews"
                :key="rev.id"
                class="user_review_card"
              >
                <RouterLink :to="`/product/${rev.productId}`" class="rev_thumb_box">
                  <img v-if="rev.productThumbnail" :src="rev.productThumbnail" :alt="rev.productTitle" />
                  <span v-else>#{{ rev.productId }}</span>
                </RouterLink>

                <div class="rev_body">
                  <div class="rev_top">
                    <RouterLink :to="`/product/${rev.productId}`" class="rev_product_title">
                      {{ rev.productTitle }}
                    </RouterLink>
                    <span class="rev_date">{{ formatDate(rev.date) }}</span>
                  </div>

                  <div class="stars">
                    <span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= rev.rating }">
                      ★
                    </span>
                  </div>

                  <p class="rev_comment">{{ rev.comment }}</p>
                </div>
              </article>
            </div>
          </div>

          <!-- 3. Shahar tanlash -->
          <div v-else-if="activeTab === 'city'" class="panel_section">
            <h2 class="panel_title">{{ t('profile.selectCityTitle') }}</h2>

            <div class="city_grid">
              <button
                v-for="regionKey in userStore.regions"
                :key="regionKey"
                type="button"
                class="city_chip"
                :class="{ active: userStore.profile.region === regionKey }"
                @click="selectRegion(regionKey)"
              >
                {{ t(`regions.${regionKey}`) }}
              </button>
            </div>
          </div>

          <!-- 4. Topshirish punktlari -->
          <div v-else-if="activeTab === 'pickup'" class="panel_section">
            <h2 class="panel_title">{{ t('profile.pickupPoints') }}</h2>
            <p class="pickup_desc">
              {{ t('profile.pickupDesc', { city: t(`regions.${userStore.profile.region}`) }) }}
            </p>
            <ul class="pickup_list">
              <li v-for="(item, idx) in pickupItems" :key="idx" class="pickup_item">
                <LocationIcon class="pickup_icon" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>

          <!-- 5. Savol-javoblar (FAQ) -->
          <div v-else-if="activeTab === 'faq'" class="panel_section">
            <h2 class="panel_title">{{ t('profile.faq') }}</h2>
            <div class="faq_list">
              <div v-for="(item, idx) in faqItems" :key="idx" class="faq_item">
                <button
                  type="button"
                  class="faq_q"
                  @click="openFaqIndex = openFaqIndex === idx ? -1 : idx"
                >
                  <span>{{ item.q }}</span>
                  <span class="chevron" :class="{ rotated: openFaqIndex === idx }">⌄</span>
                </button>
                <p v-if="openFaqIndex === idx" class="faq_a">{{ item.a }}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>
.profile_page {
  padding: 20px 0 60px;
  background: var(--main-background);
  min-height: 75vh;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--main-gray);
  margin-bottom: 18px;
}

.bc_link {
  color: var(--main-gray);
}

.bc_link:hover {
  color: var(--main-color);
}

.bc_current {
  color: var(--main-black);
  font-weight: 500;
}

/* ===== Hero ===== */
.profile_hero {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 20px;
}

.hero_user {
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar_circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--main-color);
  color: #ffffff;
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hero_name {
  font-size: 20px;
  font-weight: 700;
  color: var(--main-black);
}

.hero_sub {
  font-size: 13.5px;
  color: var(--main-gray);
}

.hero_stats {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat_box {
  min-width: 96px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #f5f6f8;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  transition: background 0.15s;
}

.stat_box:hover {
  background: var(--main-blue);
}

.stat_box b {
  font-size: 18px;
  font-weight: 700;
  color: var(--main-color);
}

.stat_box span {
  font-size: 12px;
  color: var(--main-gray);
}

/* ===== Layout ===== */
.profile_layout {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.profile_menu_col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.menu_group {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.menu_row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px;
  background: #ffffff;
  color: var(--main-black);
  font-size: 14.5px;
  font-weight: 500;
  border-bottom: 1px solid #f0f2f5;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s, color 0.15s;
}

.menu_row:last-child {
  border-bottom: none;
}

.menu_row:hover {
  background: #f9fafb;
}

.menu_row.active {
  background: var(--main-blue);
  color: var(--main-color);
}

.menu_left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.menu_icon {
  width: 21px;
  height: 21px;
  flex-shrink: 0;
}

.menu_right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.row_value {
  font-size: 13px;
  color: var(--main-gray);
  font-weight: 400;
}

.row_badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.row_badge.fav {
  background: #ff2d55;
}

.chevron {
  font-size: 18px;
  color: #9ca3af;
  line-height: 1;
  transition: transform 0.2s;
}

.chevron.rotated {
  transform: rotate(180deg);
}

.accordion_body {
  padding: 12px 16px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--main-gray);
  background: #f9fafb;
  border-bottom: 1px solid #f0f2f5;
}

/* ===== O'ng kontent ===== */
.profile_content_card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 24px;
  min-width: 0;
}

.panel_title {
  font-size: 20px;
  font-weight: 700;
  color: var(--main-black);
  margin-bottom: 18px;
}

.settings_form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form_grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.form_group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form_label {
  font-size: 13px;
  font-weight: 600;
  color: var(--main-gray);
}

.form_input {
  height: 42px;
  border: 1px solid #d0d5dd;
  border-radius: 10px;
  padding: 0 12px;
  font-size: 14px;
  color: var(--main-black);
  outline: none;
  transition: border-color 0.2s;
}

.form_input:focus {
  border-color: var(--main-color);
}

.primary_btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  padding: 0 22px;
  border-radius: 10px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.primary_btn:hover {
  opacity: 0.9;
}

.danger_zone {
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #f0f2f5;
}

.danger_title {
  font-size: 15px;
  font-weight: 600;
  color: var(--main-black);
  margin-bottom: 10px;
}

.danger_btn {
  padding: 9px 16px;
  border: 1px solid #fecdd3;
  border-radius: 10px;
  background: #fff1f2;
  color: #e11d48;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.cleared_msg {
  margin-top: 8px;
  font-size: 13px;
  color: #16a34a;
}

/* ===== Sharhlarim ===== */
.empty_panel {
  padding: 28px 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  color: var(--main-gray);
  font-size: 14.5px;
}

.user_reviews_list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user_review_card {
  display: flex;
  gap: 14px;
  padding: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.rev_thumb_box {
  width: 60px;
  height: 70px;
  border-radius: 8px;
  background: #f2f4f7;
  padding: 4px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--main-gray);
}

.rev_thumb_box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.rev_body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rev_top {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
}

.rev_product_title {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--main-black);
}

.rev_product_title:hover {
  color: var(--main-color);
}

.rev_date {
  font-size: 12px;
  color: var(--main-gray);
}

.stars {
  display: inline-flex;
  gap: 2px;
  font-size: 15px;
}

.star {
  color: #d1d5db;
}

.star.filled {
  color: #f59e0b;
}

.rev_comment {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  word-break: break-word;
}

/* ===== Shahar tanlash ===== */
.city_grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.city_chip {
  padding: 11px 12px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: var(--main-black);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: all 0.15s;
}

.city_chip:hover {
  border-color: var(--main-color);
}

.city_chip.active {
  background: var(--main-blue);
  border-color: var(--main-color);
  color: var(--main-color);
  font-weight: 600;
}

/* ===== Topshirish punktlari ===== */
.pickup_desc {
  font-size: 14px;
  color: var(--main-gray);
  margin-bottom: 14px;
  line-height: 1.5;
}

.pickup_list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pickup_item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #f9fafb;
  font-size: 14px;
  color: var(--main-black);
}

.pickup_icon {
  width: 20px;
  height: 20px;
  color: var(--main-color);
  flex-shrink: 0;
}

/* ===== FAQ ===== */
.faq_list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.faq_item {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.faq_q {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 16px;
  background: #ffffff;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--main-black);
  text-align: left;
  cursor: pointer;
}

.faq_a {
  padding: 0 16px 14px;
  font-size: 13.5px;
  color: var(--main-gray);
  line-height: 1.55;
}

/* ===== Responsive ===== */
@media (max-width: 960px) {
  .profile_layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .city_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .profile_hero {
    padding: 16px;
  }

  .hero_stats {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .stat_box {
    min-width: 0;
    padding: 8px 6px;
  }

  .form_grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .profile_content_card {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .profile_page {
    padding: 14px 0 32px;
  }

  .avatar_circle {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }

  .hero_name {
    font-size: 18px;
  }

  .menu_row {
    padding: 12px 14px;
    font-size: 14px;
  }

  .panel_title {
    font-size: 18px;
  }

  .city_grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .primary_btn,
  .danger_btn {
    width: 100%;
  }
}
</style>
