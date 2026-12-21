<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProductsStore } from '../stores/products'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useProductsStore()

const currentSlug = computed(() => route.params.slug || 'all')
const showMobileFilter = ref(false)
const categoryListRef = ref(null)

// ===== Mobile/Tablet kategoriya chips drag-to-scroll =====
let isCatDragging = false
let catStartX = 0
let catScrollLeft = 0
let catDragged = false

const onCatPointerDown = (e) => {
  if (e.pointerType === 'touch') return // Native touch scroll works smoothly
  const el = categoryListRef.value
  if (!el || el.scrollWidth <= el.clientWidth) return
  isCatDragging = true
  catDragged = false
  catStartX = e.clientX
  catScrollLeft = el.scrollLeft
}

const onCatPointerMove = (e) => {
  if (!isCatDragging) return
  const el = categoryListRef.value
  if (!el) return
  const dx = e.clientX - catStartX
  if (Math.abs(dx) > 5) {
    catDragged = true
    el.scrollLeft = catScrollLeft - dx
  }
}

const onCatPointerUp = () => {
  isCatDragging = false
}

const onCatWheel = (e) => {
  const el = categoryListRef.value
  if (!el || el.scrollWidth <= el.clientWidth) return
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault()
    el.scrollLeft += e.deltaY
  }
}

const scrollActiveCategoryIntoView = async () => {
  await nextTick()
  const el = categoryListRef.value
  if (!el || el.scrollWidth <= el.clientWidth) return
  const activeBtn = el.querySelector('.category_btn.active')
  if (activeBtn) {
    activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
}

// ===== Mahsulotlar va narx filtri =====
const baseProducts = computed(() => {
  if (currentSlug.value === 'all') {
    return store.products
  }
  return store.categoryProducts
})

const priceBounds = computed(() => {
  if (!baseProducts.value.length) return { min: 0, max: 1000 }
  const prices = baseProducts.value.map((p) => p.price)
  return {
    min: Math.floor(Math.min(...prices)),
    max: Math.ceil(Math.max(...prices)),
  }
})

const minPrice = ref(0)
const maxPrice = ref(1000)

watch(
  priceBounds,
  (bounds) => {
    minPrice.value = bounds.min
    maxPrice.value = bounds.max
  },
  { immediate: true }
)

const onMinInput = () => {
  if (minPrice.value > maxPrice.value) {
    minPrice.value = maxPrice.value
  }
  if (minPrice.value < priceBounds.value.min) {
    minPrice.value = priceBounds.value.min
  }
}

const onMaxInput = () => {
  if (maxPrice.value < minPrice.value) {
    maxPrice.value = minPrice.value
  }
  if (maxPrice.value > priceBounds.value.max) {
    maxPrice.value = priceBounds.value.max
  }
}

const resetPriceFilter = () => {
  minPrice.value = priceBounds.value.min
  maxPrice.value = priceBounds.value.max
}

const rangeTrackStyle = computed(() => {
  const range = priceBounds.value.max - priceBounds.value.min || 1
  const left = ((minPrice.value - priceBounds.value.min) / range) * 100
  const right = ((maxPrice.value - priceBounds.value.min) / range) * 100
  return {
    left: `${Math.max(0, Math.min(100, left))}%`,
    width: `${Math.max(0, Math.min(100, right - left))}%`,
  }
})

const displayedProducts = computed(() => {
  return baseProducts.value.filter(
    (item) => item.price >= minPrice.value && item.price <= maxPrice.value
  )
})

const pageTitle = computed(() => {
  if (currentSlug.value === 'all') return t('category.allProducts')
  const found = store.categories.find((c) => c.slug === currentSlug.value)
  return found ? found.name : currentSlug.value
})

const errorMessage = computed(() => {
  if (!store.error) return ''
  return store.error.startsWith('errors.') ? t(store.error) : store.error
})

const loadData = async () => {
  await store.fetchCategories()

  if (currentSlug.value === 'all') {
    await store.fetchProducts()
  } else {
    await store.fetchProductsByCategory(currentSlug.value)
  }

  scrollActiveCategoryIntoView()
}

const selectCategory = (slug) => {
  if (catDragged) {
    catDragged = false
    return
  }
  if (slug === 'all') {
    router.push('/category')
  } else {
    router.push(`/category/${slug}`)
  }
}

onMounted(loadData)
watch(() => route.params.slug, loadData)
</script>

<template>
  <main class="category_page">
    <div class="container">
      <!-- Yo'l ko'rsatkich -->
      <div class="breadcrumb">
        <RouterLink to="/" class="breadcrumb_link">{{ t('nav.home') }}</RouterLink>
        <span class="breadcrumb_sep">›</span>
        <span class="breadcrumb_current">{{ pageTitle }}</span>
      </div>

      <div class="category_layout">
        <!-- Chap tomon: Sticky Sidebar (Turkumlar + Narx filtri) -->
        <aside class="sidebar">
          <div class="sidebar_block">
            <div class="sidebar_head">
              <h3 class="sidebar_title">{{ t('category.categories') }}</h3>
              <button
                type="button"
                class="mobile_filter_toggle"
                :class="{ active: showMobileFilter }"
                @click="showMobileFilter = !showMobileFilter"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span>{{ t('category.filter') }}</span>
              </button>
            </div>

            <ul
              ref="categoryListRef"
              class="category_list"
              @pointerdown="onCatPointerDown"
              @pointermove="onCatPointerMove"
              @pointerup="onCatPointerUp"
              @pointerleave="onCatPointerUp"
              @wheel="onCatWheel"
            >
              <li>
                <button
                  type="button"
                  class="category_btn"
                  :class="{ active: currentSlug === 'all' }"
                  @click="selectCategory('all')"
                >
                  {{ t('category.allCategories') }}
                </button>
              </li>

              <li v-for="cat in store.categories" :key="cat.slug">
                <button
                  type="button"
                  class="category_btn"
                  :class="{ active: currentSlug === cat.slug }"
                  @click="selectCategory(cat.slug)"
                >
                  {{ cat.name }}
                </button>
              </li>
            </ul>
          </div>

          <!-- Narx filtri -->
          <div class="sidebar_block price_filter" :class="{ mobile_open: showMobileFilter }">
            <div class="price_header">
              <h3 class="sidebar_title">{{ t('category.priceTitle') }}</h3>
              <button type="button" class="reset_btn" @click="resetPriceFilter">
                {{ t('category.resetFilter') }}
              </button>
            </div>

            <div class="price_inputs">
              <label class="price_input_box">
                <span class="price_label">{{ t('category.from') }}</span>
                <input
                  v-model.number="minPrice"
                  type="number"
                  :min="priceBounds.min"
                  :max="maxPrice"
                  class="price_input"
                  @change="onMinInput"
                />
              </label>

              <label class="price_input_box">
                <span class="price_label">{{ t('category.to') }}</span>
                <input
                  v-model.number="maxPrice"
                  type="number"
                  :min="minPrice"
                  :max="priceBounds.max"
                  class="price_input"
                  @change="onMaxInput"
                />
              </label>
            </div>

            <div class="range_slider" :key="`${priceBounds.min}-${priceBounds.max}`">
              <div class="range_track_bg"></div>
              <div class="range_track_active" :style="rangeTrackStyle"></div>

              <input
                v-model.number="minPrice"
                type="range"
                :min="priceBounds.min"
                :max="priceBounds.max"
                class="range_input"
                @input="onMinInput"
              />
              <input
                v-model.number="maxPrice"
                type="range"
                :min="priceBounds.min"
                :max="priceBounds.max"
                class="range_input"
                @input="onMaxInput"
              />
            </div>
          </div>
        </aside>

        <!-- O'ng tomon: Mahsulotlar -->
        <section class="category_content">
          <div class="content_header">
            <h1 class="content_title">{{ pageTitle }}</h1>
            <span class="content_count">
              {{ t('category.foundCount', { count: displayedProducts.length }) }}
            </span>
          </div>

          <div v-if="store.loading" class="status_text">{{ t('category.loading') }}</div>

          <div v-else-if="store.error" class="status_text error">
            {{ errorMessage }}
          </div>

          <div v-else-if="displayedProducts.length === 0" class="status_text">
            {{ t('category.emptyRange') }}
          </div>

          <div v-else class="products_grid">
            <ProductCard v-for="item in displayedProducts" :key="item.id" :product="item" />
          </div>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped>
.category_page {
  padding: 20px 0 60px;
  background: var(--main-background);
  min-height: 100vh;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--main-gray);
  margin-bottom: 18px;
}

.breadcrumb_link {
  color: var(--main-gray);
  transition: color 0.15s;
}

.breadcrumb_link:hover {
  color: var(--main-color);
}

.breadcrumb_current {
  color: var(--main-black);
  font-weight: 500;
}

.category_layout {
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.sidebar {
  position: sticky;
  top: 20px;
  background: #ffffff;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
  max-width: 100%;
}

.sidebar_block {
  min-width: 0;
  max-width: 100%;
}

.sidebar_head,
.price_header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.sidebar_title {
  font-size: 16px;
  font-weight: 700;
  color: var(--main-black);
}

.mobile_filter_toggle {
  display: none;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  background: var(--main-blue);
  color: var(--main-color);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}

.mobile_filter_toggle.active {
  background: var(--main-color);
  color: #ffffff;
}

.reset_btn {
  font-size: 12.5px;
  color: var(--main-color);
  cursor: pointer;
  font-weight: 500;
}

.category_list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 4px;
}

.category_list::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

.category_list::-webkit-scrollbar-thumb {
  background: #d0d5dd;
  border-radius: 10px;
}

.category_btn {
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--main-black);
  font-size: 13.5px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.category_btn:hover {
  background: var(--main-background);
}

.category_btn.active {
  background: var(--main-blue);
  color: var(--main-color);
  font-weight: 600;
}

/* ===== Narx filtri ===== */
.price_filter {
  padding-top: 14px;
  border-top: 1px solid #f0f2f5;
}

.price_inputs {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  margin-bottom: 18px;
}

.price_input_box {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #f2f4f7;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid transparent;
  transition: border-color 0.2s;
  min-width: 0;
}

.price_input_box:focus-within {
  border-color: var(--main-color);
  background: #ffffff;
}

.price_label {
  font-size: 12px;
  color: var(--main-gray);
  flex-shrink: 0;
}

.price_input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  color: var(--main-black);
}

.price_input::-webkit-outer-spin-button,
.price_input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.range_slider {
  position: relative;
  height: 20px;
  display: flex;
  align-items: center;
}

.range_track_bg {
  position: absolute;
  width: 100%;
  height: 3px;
  background: #e2e4e8;
  border-radius: 4px;
}

.range_track_active {
  position: absolute;
  height: 3px;
  background: var(--main-color);
  border-radius: 4px;
}

.range_input {
  position: absolute;
  width: 100%;
  height: 3px;
  background: transparent;
  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
}

.range_input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--main-color);
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
}

.range_input::-moz-range-thumb {
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid var(--main-color);
  cursor: pointer;
}

/* ===== O'ng qism ===== */
.category_content {
  min-width: 0;
  width: 100%;
  max-width: 100%;
}

.content_header {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;
}

.content_title {
  font-size: 24px;
  font-weight: 700;
  color: var(--main-black);
}

.content_count {
  font-size: 14px;
  color: var(--main-gray);
}

.products_grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.status_text {
  text-align: center;
  padding: 40px 0;
  font-size: 16px;
  color: var(--main-gray);
}

.status_text.error {
  color: #ff1a75;
}

/* ===== Responsive ===== */
@media (max-width: 1200px) {
  .products_grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .category_page {
    padding: 14px 0 36px;
  }

  .category_layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .sidebar {
    position: static;
    padding: 14px;
    gap: 12px;
    width: 100%;
    overflow: hidden;
  }

  .mobile_filter_toggle {
    display: inline-flex;
  }

  .category_list {
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    max-height: none;
    width: 100%;
    max-width: 100%;
    gap: 8px;
    padding: 2px 0 6px;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
    scrollbar-width: none;
    user-select: none;
  }

  .category_list::-webkit-scrollbar {
    display: none;
  }

  .category_list li {
    flex-shrink: 0;
  }

  .category_btn {
    white-space: nowrap;
    width: auto;
    background: #f2f4f7;
    padding: 7px 14px;
    border-radius: 999px;
    font-size: 13px;
  }

  .price_filter {
    display: none;
  }

  .price_filter.mobile_open {
    display: block;
  }

  .products_grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
}

@media (max-width: 768px) {
  .content_title {
    font-size: 20px;
  }

  .products_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .sidebar {
    padding: 12px;
  }

  .sidebar_title {
    font-size: 15px;
  }

  .content_title {
    font-size: 18px;
  }

  .content_count {
    font-size: 13px;
  }

  .products_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
}
</style>
