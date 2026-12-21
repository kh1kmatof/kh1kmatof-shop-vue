<script setup>
import { useI18n } from 'vue-i18n'
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductsStore } from '../stores/products'
import { useFavouritesStore } from '../stores/favourites'
import { useBasketStore } from '../stores/basket'
import { useUserStore } from '../stores/user'

const { locale, t } = useI18n()
const router = useRouter()
const store = useProductsStore()
const favStore = useFavouritesStore()
const basketStore = useBasketStore()
const userStore = useUserStore()

const isOpen = ref(false)
const locationRef = ref(null)

// ===== Qidiruv (Search + 300ms Debounce) =====
const searchQuery = ref('')
const isSearchOpen = ref(false)
const searchRef = ref(null)
let debounceTimer = null

watch(searchQuery, (newVal) => {
  clearTimeout(debounceTimer)

  if (!newVal.trim()) {
    store.searchResults = []
    isSearchOpen.value = false
    return
  }

  isSearchOpen.value = true

  debounceTimer = setTimeout(() => {
    store.searchProducts(newVal)
  }, 300)
})

const clearSearch = () => {
  clearTimeout(debounceTimer)
  searchQuery.value = ''
  store.searchResults = []
  isSearchOpen.value = false
}

const goToProduct = (id) => {
  clearSearch()
  router.push(`/product/${id}`)
}

const handleSearch = () => {
  if (!searchQuery.value.trim()) return
  clearTimeout(debounceTimer)
  isSearchOpen.value = true
  store.searchProducts(searchQuery.value)
}

const toggleLang = () => {
  locale.value = locale.value === 'uz' ? 'ru' : 'uz'
  localStorage.setItem('lang', locale.value)
}

const selectRegion = (regionKey) => {
  userStore.setRegion(regionKey)
  isOpen.value = false
}

const handleClickOutside = (event) => {
  if (locationRef.value && !locationRef.value.contains(event.target)) {
    isOpen.value = false
  }
  if (searchRef.value && !searchRef.value.contains(event.target)) {
    clearSearch()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  clearTimeout(debounceTimer)
})

const onSearchFocus = () => {
  if (searchQuery.value.trim()) {
    isSearchOpen.value = true
  }
}
</script>

<template>
  <nav class="nav">
    <!-- Tepa qism: Manzil, Buyurtmalar, Til -->
    <div class="nav_top">
      <div class="container">
        <div class="nav_location" ref="locationRef">
          <button type="button" class="location_btn" @click="isOpen = !isOpen">
            <LocationIcon class="location_icon" />
            <span class="location_prefix">{{ t('nav.deliveryCity') }} ·</span>
            <span class="location_name">{{ t(`regions.${userStore.profile.region}`) }}</span>
            <svg
              class="location_arrow"
              :class="{ rotated: isOpen }"
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
            >
              <path
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="m6 9l6 6l6-6"
              />
            </svg>
          </button>

          <ul v-if="isOpen" class="location_dropdown">
            <li
              v-for="regionKey in userStore.regions"
              :key="regionKey"
              class="location_item"
              :class="{ active: regionKey === userStore.profile.region }"
              @click="selectRegion(regionKey)"
            >
              {{ t(`regions.${regionKey}`) }}
            </li>
          </ul>
        </div>

        <div class="nav_right">
          <RouterLink to="/orders" class="order-button">
            {{ t('nav.order') }}
          </RouterLink>

          <button type="button" class="change-language" @click="toggleLang">
            <UzbIcon v-if="locale === 'uz'" />
            <RusIcon v-else />
            <span>{{ t('nav.lang') }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Asosiy qism: Logo, Katalog, Qidiruv, Tugmalar -->
    <div class="nav_main">
      <div class="container">
        <RouterLink :to="{ name: 'home' }" class="logo">
          <img src="/public/favicon.ico" alt="kh1kmatof market" />
          <span>kh1kmatof market</span>
        </RouterLink>

        <RouterLink to="/category" class="catalog_btn">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
          </svg>
          <span>{{ t('nav.catalog') }}</span>
        </RouterLink>

        <!-- Qidiruv va jonli natijalar oynasi -->
        <div class="search_wrapper" ref="searchRef">
          <form class="nav_search" @submit.prevent="handleSearch">
            <span class="mobile_search_icon" aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>

            <input
              v-model="searchQuery"
              type="text"
              class="search_input"
              :placeholder="t('nav.searchPlaceholder')"
              @focus="onSearchFocus"
            />

            <button
              v-if="searchQuery"
              type="button"
              class="clear_btn"
              :aria-label="t('nav.clear')"
              @click="clearSearch"
            >
              ×
            </button>

            <button type="submit" class="search_btn" aria-label="Search">
              <span v-if="store.searchLoading" class="spinner"></span>
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </form>

          <Transition name="dropdown-fade">
            <div v-if="isSearchOpen" class="search_dropdown">
              <div v-if="store.searchLoading" class="search_status">
                {{ t('nav.searching') }}
              </div>

              <div v-else-if="store.searchResults.length === 0" class="search_status">
                {{ t('nav.searchEmpty', { query: searchQuery }) }}
              </div>

              <ul v-else class="search_list">
                <li
                  v-for="item in store.searchResults"
                  :key="item.id"
                  class="search_item"
                  @click="goToProduct(item.id)"
                >
                  <img :src="item.thumbnail" :alt="item.title" class="search_item_img" />
                  <div class="search_item_info">
                    <span class="search_item_title">{{ item.title }}</span>
                    <span class="search_item_price">${{ item.price }}</span>
                  </div>
                </li>
              </ul>
            </div>
          </Transition>
        </div>

        <!-- Mobile/Tablet yurakcha tugmasi (qidiruv yonida) -->
        <RouterLink to="/favourites" class="mobile_fav_btn" :aria-label="t('nav.favourites')">
          <FavouriteIcon class="mobile_fav_icon" />
          <span v-if="favStore.count" class="mobile_fav_badge">{{ favStore.count }}</span>
        </RouterLink>

        <!-- Desktop o'ng tugmalar -->
        <div class="nav_actions">
          <RouterLink to="/profile" class="action_btn" :aria-label="t('nav.profile')">
            <UserIcon class="action_icon" />
            <span class="action_text profile_text">{{ t('nav.profile') }}</span>
          </RouterLink>

          <RouterLink to="/favourites" class="action_btn">
            <FavouriteIcon class="action_icon" />
            <span class="action_text">{{ t('nav.favourites') }}</span>
            <span v-if="favStore.count" class="nav_badge fav_badge">{{ favStore.count }}</span>
          </RouterLink>

          <RouterLink to="/basket" class="action_btn">
            <BasketIcon class="action_icon" />
            <span class="action_text">{{ t('nav.basket') }}</span>
            <span v-if="basketStore.totalTypes" class="nav_badge">{{ basketStore.totalTypes }}</span>
          </RouterLink>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.nav {
  position: relative;
  z-index: 300;
}

.nav_badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 6px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.fav_badge {
  background: #ff2d55;
}

/* ===== Tepa qism (nav_top) ===== */
.nav_top {
  width: 100%;
  min-height: 36px;
  background: var(--main-blue);
  display: flex;
  align-items: center;
}

.nav_top .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.nav_location {
  position: relative;
  display: inline-block;
  min-width: 0;
}

.location_btn {
  display: flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--main-black);
  max-width: 100%;
}

.location_prefix {
  display: none;
  font-weight: 400;
  opacity: 0.85;
  white-space: nowrap;
}

.location_name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.location_icon {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

.location_arrow {
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.location_arrow.rotated {
  transform: rotate(180deg);
}

.location_dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 8px;
  width: 210px;
  max-width: calc(100vw - 30px);
  max-height: 260px;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
  list-style: none;
  padding: 6px 0;
  z-index: 350;
}

.location_item {
  padding: 9px 14px;
  font-size: 14px;
  color: var(--main-black);
  cursor: pointer;
  transition: background 0.15s;
}

.location_item:hover {
  background: var(--main-background);
}

.location_item.active {
  background: var(--main-blue);
  color: var(--main-color);
  font-weight: 600;
}

.nav_right {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;
}

.order-button {
  font-size: 14px;
  color: var(--main-gray);
  font-weight: 400;
  transition: color 0.15s;
}

.order-button:hover {
  color: var(--main-color);
}

.change-language {
  display: flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px 0;
}

.change-language span {
  color: var(--main-black);
  font-weight: 500;
  font-size: 13.5px;
}

.change-language svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

/* ===== Asosiy qism (nav_main) ===== */
.nav_main {
  padding: 16px 0;
  background: #ffffff;
  border-bottom: 1px solid #f0f2f5;
}

.nav_main .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.logo img {
  width: 38px;
  height: 38px;
  object-fit: contain;
}

.logo span {
  font-family: 'Black', 'Roboto', sans-serif;
  font-size: 21px;
  color: var(--main-color);
  white-space: nowrap;
}

.catalog_btn {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 18px;
  border: none;
  border-radius: 8px;
  background: var(--main-blue);
  color: var(--main-color);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.catalog_btn:hover {
  opacity: 0.85;
}

/* ===== Qidiruv va Dropdown ===== */
.search_wrapper {
  position: relative;
  flex: 1;
  min-width: 0;
}

.nav_search {
  display: flex;
  align-items: center;
  height: 40px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
  transition: border-color 0.2s ease;
}

.nav_search:focus-within {
  border-color: var(--main-color);
}

.mobile_search_icon {
  display: none;
  align-items: center;
  justify-content: center;
  padding-left: 12px;
  color: var(--main-gray);
  flex-shrink: 0;
}

.search_input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 14px;
  border: none;
  outline: none;
  font-size: 14px;
  color: var(--main-black);
  background: transparent;
}

.search_input::placeholder {
  color: var(--main-gray);
}

.clear_btn {
  background: transparent;
  border: none;
  font-size: 20px;
  color: var(--main-gray);
  padding: 0 10px;
  cursor: pointer;
  line-height: 1;
  flex-shrink: 0;
}

.clear_btn:hover {
  color: var(--main-black);
}

.search_btn {
  width: 60px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: var(--main-background);
  color: var(--main-black);
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s ease;
}

.search_btn:hover {
  background: var(--main-blue);
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid #d0d5dd;
  border-top-color: var(--main-color);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.search_dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.16);
  z-index: 320;
  max-height: 380px;
  overflow-y: auto;
  padding: 8px 0;
}

.search_status {
  padding: 18px 16px;
  text-align: center;
  font-size: 14px;
  color: var(--main-gray);
}

.search_list {
  list-style: none;
}

.search_item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 14px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.search_item:hover {
  background: var(--main-background);
}

.search_item_img {
  width: 44px;
  height: 44px;
  object-fit: contain;
  background: #f2f4f7;
  border-radius: 8px;
  padding: 4px;
  flex-shrink: 0;
}

.search_item_info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.search_item_title {
  font-size: 14px;
  color: var(--main-black);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search_item_price {
  font-size: 13px;
  font-weight: 700;
  color: var(--main-color);
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* Mobile yurakcha tugmasi (desktopda yashirin) */
.mobile_fav_btn {
  display: none;
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f2f4f7;
  color: var(--main-black);
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mobile_fav_icon {
  width: 21px;
  height: 21px;
}

.mobile_fav_badge {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 999px;
  background: #ff2d55;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ===== O'ng tugmalar ===== */
.nav_actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.action_btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 8px;
  color: var(--main-black);
  font-size: 14px;
  font-weight: 500;
  transition: background 0.15s ease;
}

.action_btn:hover {
  background: var(--main-background);
}

.action_icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

/* ===== Laptop (1025px - 1180px) ===== */
@media (max-width: 1180px) {
  .profile_text {
    display: none;
  }

  .nav_main .container {
    gap: 12px;
  }

  .logo span {
    font-size: 19px;
  }
}

/* ===== Tablet va Mobile (1024px dan pastda) ===== */
@media (max-width: 1024px) {
  .nav_top {
    background: var(--main-color);
    min-height: 38px;
  }

  .location_btn,
  .change-language span {
    color: #ffffff;
  }

  .location_prefix {
    display: inline;
  }

  .order-button,
  .logo,
  .catalog_btn,
  .nav_actions {
    display: none;
  }

  .nav_main {
    padding: 10px 0 12px;
    background: var(--main-color);
    border-bottom: none;
  }

  .nav_main .container {
    gap: 10px;
  }

  .nav_search {
    height: 42px;
    border: none;
    border-radius: 999px;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  .mobile_search_icon {
    display: flex;
  }

  .search_input {
    padding: 0 8px;
  }

  .search_btn {
    display: none;
  }

  .mobile_fav_btn {
    display: inline-flex;
    background: #ffffff;
    width: 42px;
    height: 42px;
  }
}

/* ===== Kichik Mobile (480px dan pastda) ===== */
@media (max-width: 480px) {
  .location_prefix {
    display: none;
  }

  .location_btn {
    font-size: 13px;
  }

  .change-language span {
    font-size: 12.5px;
  }

  .nav_search {
    height: 40px;
  }

  .search_input {
    font-size: 13.5px;
  }

  .mobile_fav_btn {
    width: 40px;
    height: 40px;
  }
}
</style>
