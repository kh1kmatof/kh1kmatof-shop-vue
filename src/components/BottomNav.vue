<script setup>
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useBasketStore } from '../stores/basket'
import { useFavouritesStore } from '../stores/favourites'

const { t } = useI18n()
const route = useRoute()
const basketStore = useBasketStore()
const favStore = useFavouritesStore()

const isRouteActive = (name) => {
  if (name === 'home') return route.name === 'home'
  if (name === 'category') return route.name === 'category'
  if (name === 'basket') return route.name === 'basket'
  if (name === 'favourites') return route.name === 'favourites'
  if (name === 'profile') return route.name === 'profile' || route.name === 'orders'
  return false
}
</script>

<template>
  <nav class="bottom_nav" aria-label="Mobile navigation">
    <RouterLink to="/" class="bnav_item" :class="{ active: isRouteActive('home') }">
      <span class="bnav_icon_wrap">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
          <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      </span>
      <span class="bnav_label">{{ t('nav.home') }}</span>
    </RouterLink>

    <RouterLink to="/category" class="bnav_item" :class="{ active: isRouteActive('category') }">
      <span class="bnav_icon_wrap">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="10" cy="10" r="6" />
          <path d="m21 21-4.5-4.5" />
          <path d="M17 6h4" />
          <path d="M17 10h4" />
        </svg>
      </span>
      <span class="bnav_label">{{ t('nav.catalog') }}</span>
    </RouterLink>

    <RouterLink to="/basket" class="bnav_item" :class="{ active: isRouteActive('basket') }">
      <span class="bnav_icon_wrap">
        <BasketIcon class="bnav_svg" />
        <span v-if="basketStore.totalTypes" class="bnav_badge">
          {{ basketStore.totalTypes }}
        </span>
      </span>
      <span class="bnav_label">{{ t('nav.basket') }}</span>
    </RouterLink>

    <RouterLink to="/favourites" class="bnav_item" :class="{ active: isRouteActive('favourites') }">
      <span class="bnav_icon_wrap">
        <FavouriteIcon class="bnav_svg" />
        <span v-if="favStore.count" class="bnav_badge fav">
          {{ favStore.count }}
        </span>
      </span>
      <span class="bnav_label">{{ t('nav.favourites') }}</span>
    </RouterLink>

    <RouterLink to="/profile" class="bnav_item" :class="{ active: isRouteActive('profile') }">
      <span class="bnav_icon_wrap">
        <UserIcon class="bnav_svg" />
      </span>
      <span class="bnav_label">{{ t('nav.profile') }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.bottom_nav {
  display: none;
}

@media (max-width: 1024px) {
  .bottom_nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 400;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    align-items: center;
    height: 62px;
    background: #ffffff;
    border-top: 1px solid #e5e7eb;
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.06);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  .bnav_item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 100%;
    color: #6b7280;
    text-decoration: none;
    transition: color 0.15s ease;
    min-width: 0;
    padding: 4px 2px;
  }

  .bnav_item.active {
    color: var(--main-color);
  }

  .bnav_icon_wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
  }

  .bnav_svg {
    width: 22px;
    height: 22px;
  }

  .bnav_badge {
    position: absolute;
    top: -5px;
    right: -10px;
    min-width: 17px;
    height: 17px;
    padding: 0 4px;
    border-radius: 999px;
    background: #111827;
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .bnav_item.active .bnav_badge {
    background: var(--main-color);
  }

  .bnav_badge.fav {
    background: #ff2d55;
  }

  .bnav_label {
    font-size: 11px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .bottom_nav {
    height: 58px;
  }

  .bnav_label {
    font-size: 10px;
  }
}
</style>
