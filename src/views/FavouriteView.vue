<script setup>
import { useI18n } from 'vue-i18n'
import { useFavouritesStore } from '../stores/favourites'

const { t } = useI18n()
const favStore = useFavouritesStore()
</script>

<template>
  <main class="favourites_page">
    <div class="container">
      <nav class="breadcrumb">
        <RouterLink to="/" class="bc_link">{{ t('nav.home') }}</RouterLink>
        <span class="bc_sep">›</span>
        <span class="bc_current">{{ t('favourites.title') }}</span>
      </nav>

      <!-- Bo'sh holat -->
      <div v-if="favStore.items.length === 0" class="empty_state">
        <div class="empty_icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="50"
            height="50"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
            />
          </svg>
        </div>
        <h2 class="empty_title">{{ t('favourites.emptyTitle') }}</h2>
        <p class="empty_text">{{ t('favourites.emptyText') }}</p>
        <RouterLink to="/" class="empty_btn">
          {{ t('favourites.backHome') }}
        </RouterLink>
      </div>

      <!-- To'la holat -->
      <template v-else>
        <div class="page_header">
          <div class="header_left">
            <h1 class="page_title">{{ t('favourites.title') }}</h1>
            <span class="page_count">{{ t('favourites.count', { count: favStore.count }) }}</span>
          </div>

          <button
            type="button"
            class="clear_all_btn"
            @click="favStore.clearFavourites()"
          >
            {{ t('favourites.clearAll') }}
          </button>
        </div>

        <div class="products_grid">
          <ProductCard
            v-for="item in favStore.items"
            :key="item.id"
            :product="item"
          />
        </div>
      </template>
    </div>
  </main>
</template>

<style scoped>
.favourites_page {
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
  transition: color 0.15s;
}

.bc_link:hover {
  color: var(--main-color);
}

.bc_current {
  color: var(--main-black);
  font-weight: 500;
}

.page_header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}

.header_left {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.page_title {
  font-size: 24px;
  font-weight: 700;
  color: var(--main-black);
}

.page_count {
  font-size: 14px;
  color: var(--main-gray);
}

.clear_all_btn {
  border: 1px solid #e2e4e8;
  background: #ffffff;
  color: var(--main-black);
  font-size: 13.5px;
  font-weight: 500;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}

.clear_all_btn:hover {
  background: #ffe4ef;
  color: #ff1a75;
  border-color: #ff1a75;
}

.products_grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
}

.empty_state {
  background: #ffffff;
  border-radius: 16px;
  padding: 56px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty_icon {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: var(--main-blue);
  color: var(--main-color);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.empty_title {
  font-size: 21px;
  font-weight: 700;
  color: var(--main-black);
}

.empty_text {
  font-size: 14px;
  color: var(--main-gray);
  max-width: 360px;
  line-height: 1.5;
}

.empty_btn {
  margin-top: 8px;
  padding: 12px 24px;
  border-radius: 10px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 600;
  transition: opacity 0.2s;
}

.empty_btn:hover {
  opacity: 0.9;
}

@media (max-width: 1280px) {
  .products_grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .products_grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
}

@media (max-width: 768px) {
  .products_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .favourites_page {
    padding: 14px 0 32px;
  }

  .page_title {
    font-size: 20px;
  }

  .clear_all_btn {
    padding: 7px 12px;
    font-size: 12.5px;
  }

  .products_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .empty_state {
    padding: 40px 16px;
  }

  .empty_title {
    font-size: 18px;
  }
}
</style>
