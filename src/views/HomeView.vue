<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProductsStore } from '../stores/products'

const { t } = useI18n()
const router = useRouter()
const store = useProductsStore()

// ===== 1. Hero Slider ma'lumotlari =====
const bannerData = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=80',
    link: '/product/1',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1400&q=80',
    link: '/category/beauty',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1400&q=80',
    link: '/category/smartphones',
  },
]

const banners = computed(() =>
  bannerData.map((b) => ({
    ...b,
    title: t(`home.banners.${b.id}.title`),
    subtitle: t(`home.banners.${b.id}.subtitle`),
  }))
)

const extendedBanners = computed(() => {
  const list = banners.value
  return [
    { ...list[list.length - 1], id: 'clone-last' },
    ...list,
    { ...list[0], id: 'clone-first' },
  ]
})

const currentIndex = ref(1)
const isTransitioning = ref(true)
let isMoving = false
let autoPlayTimer = null

const activeDot = computed(() => {
  if (currentIndex.value === 0) return bannerData.length - 1
  if (currentIndex.value === bannerData.length + 1) return 0
  return currentIndex.value - 1
})

const isDragging = ref(false)
const dragStartX = ref(0)
const dragOffset = ref(0)
let hasDragged = false

const trackStyle = computed(() => {
  const baseTranslate = -(currentIndex.value * 100)
  return {
    transform: `translateX(calc(${baseTranslate}% + ${dragOffset.value}px))`,
    transition:
      isTransitioning.value && !isDragging.value
        ? 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)'
        : 'none',
  }
})

const nextSlide = () => {
  if (isMoving || currentIndex.value >= bannerData.length + 1) return
  isMoving = true
  isTransitioning.value = true
  currentIndex.value++
}

const prevSlide = () => {
  if (isMoving || currentIndex.value <= 0) return
  isMoving = true
  isTransitioning.value = true
  currentIndex.value--
}

const handleTransitionEnd = (e) => {
  if (e.propertyName !== 'transform') return
  isMoving = false

  if (currentIndex.value === bannerData.length + 1) {
    isTransitioning.value = false
    currentIndex.value = 1
  }

  if (currentIndex.value === 0) {
    isTransitioning.value = false
    currentIndex.value = bannerData.length
  }
}

const goToSlide = (index) => {
  if (isMoving || index === activeDot.value) return
  isMoving = true
  isTransitioning.value = true
  currentIndex.value = index + 1
  startAutoPlay()
}

const startAutoPlay = () => {
  clearInterval(autoPlayTimer)
  autoPlayTimer = setInterval(nextSlide, 4000)
}

const onPointerDown = (e) => {
  if (e.target.closest('.slider_arrow') || e.target.closest('.slider_dots')) return

  if (currentIndex.value === 0) {
    isTransitioning.value = false
    currentIndex.value = bannerData.length
  } else if (currentIndex.value === bannerData.length + 1) {
    isTransitioning.value = false
    currentIndex.value = 1
  }

  isDragging.value = true
  isMoving = false
  dragStartX.value = e.clientX
  dragOffset.value = 0
  hasDragged = false
  clearInterval(autoPlayTimer)
}

const onPointerMove = (e) => {
  if (!isDragging.value) return
  const diff = e.clientX - dragStartX.value
  dragOffset.value = diff

  if (Math.abs(diff) > 6) {
    hasDragged = true
  }
}

const onPointerUp = () => {
  if (!isDragging.value) return

  const moved = dragOffset.value
  const threshold = 50

  isDragging.value = false
  dragOffset.value = 0

  if (moved < -threshold) {
    nextSlide()
  } else if (moved > threshold) {
    prevSlide()
  } else {
    isTransitioning.value = true
  }

  startAutoPlay()
}

const onSlideClick = (link) => {
  if (hasDragged) {
    hasDragged = false
    return
  }
  router.push(link)
}

// ===== 2. Slider ostidagi kichik kategoriyalar =====
const quickCategoryData = [
  {
    id: 1,
    slug: 'smartphones',
    image: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-5s/thumbnail.webp',
  },
  {
    id: 2,
    slug: 'groceries',
    image: 'https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp',
  },
  {
    id: 3,
    slug: 'beauty',
    image: 'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp',
  },
  {
    id: 4,
    slug: 'furniture',
    image: 'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp',
  },
  {
    id: 5,
    slug: 'fragrances',
    image: 'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/thumbnail.webp',
  },
]

const quickCategories = computed(() =>
  quickCategoryData.map((c) => ({
    ...c,
    title: t(`home.quickCategories.${c.slug}`),
  }))
)

// ===== 3. 3 qator (18 ta) + "Yana 12 tasini ko'rsatish" mantiqi =====
const INITIAL_COUNT = 18
const STEP_COUNT = 12

const visibleCount = ref(INITIAL_COUNT)
const hasExpanded = ref(false)

const visibleProducts = computed(() => {
  return store.products.slice(0, visibleCount.value)
})

const handleShowMore = () => {
  if (!hasExpanded.value) {
    visibleCount.value += STEP_COUNT
    hasExpanded.value = true
  } else {
    router.push('/category')
  }
}

// ===== 4. Har bir kategoriyadan eng arzon 1 tadan mahsulot =====
const cheapestByCategory = computed(() => {
  const map = new Map()

  for (const product of store.products) {
    const existing = map.get(product.category)
    if (!existing || product.price < existing.price) {
      map.set(product.category, product)
    }
  }

  return Array.from(map.values()).sort((a, b) => a.price - b.price)
})

const errorMessage = computed(() => {
  if (!store.error) return ''
  return store.error.startsWith('errors.') ? t(store.error) : store.error
})

onMounted(() => {
  startAutoPlay()
  store.fetchProducts()
})

onUnmounted(() => {
  clearInterval(autoPlayTimer)
})
</script>

<template>
  <main class="home">
    <div class="container">
      <!-- ===== HERO SLIDER ===== -->
      <section
        class="hero_slider"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointerleave="onPointerUp"
        @pointercancel="onPointerUp"
      >
        <div
          class="slider_track"
          :style="trackStyle"
          @transitionend="handleTransitionEnd"
        >
          <div
            v-for="banner in extendedBanners"
            :key="banner.id"
            class="slide_item"
            draggable="false"
            @click="onSlideClick(banner.link)"
          >
            <img
              :src="banner.image"
              :alt="banner.title"
              class="slide_img"
              draggable="false"
            />
            <div class="slide_overlay">
              <h2 class="slide_title">{{ banner.title }}</h2>
              <p class="slide_subtitle">{{ banner.subtitle }}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          class="slider_arrow left"
          :aria-label="t('home.prevSlide')"
          @click.stop.prevent="prevSlide(); startAutoPlay()"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          class="slider_arrow right"
          :aria-label="t('home.nextSlide')"
          @click.stop.prevent="nextSlide(); startAutoPlay()"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        <div class="slider_dots">
          <button
            v-for="(banner, index) in banners"
            :key="banner.id"
            type="button"
            class="dot"
            :class="{ active: index === activeDot }"
            @click.stop.prevent="goToSlide(index)"
          ></button>
        </div>
      </section>

      <!-- ===== KICHIK KATEGORIYALAR ===== -->
      <section class="quick_categories">
        <RouterLink
          v-for="cat in quickCategories"
          :key="cat.id"
          :to="`/category/${cat.slug}`"
          class="quick_cat_card"
        >
          <img :src="cat.image" :alt="cat.title" class="quick_cat_img" />
          <span class="quick_cat_title">{{ cat.title }}</span>
        </RouterLink>
      </section>

      <!-- ===== 1. MASHHUR MAHSULOTLAR ===== -->
      <section class="products_section">
        <RouterLink to="/category" class="section_title section_link">
          {{ t('home.popular') }} ›
        </RouterLink>

        <div v-if="store.loading" class="products_grid">
          <div v-for="n in INITIAL_COUNT" :key="n" class="skeleton_card">
            <div class="skeleton_img shimmer"></div>
            <div class="skeleton_line w_50 shimmer"></div>
            <div class="skeleton_line w_35 shimmer"></div>
            <div class="skeleton_line w_90 shimmer"></div>
            <div class="skeleton_btn shimmer"></div>
          </div>
        </div>

        <div v-else-if="store.error" class="status_text error">
          {{ errorMessage }}
        </div>

        <template v-else>
          <div class="products_grid">
            <ProductCard
              v-for="item in visibleProducts"
              :key="item.id"
              :product="item"
            />
          </div>

          <button
            v-if="store.products.length > INITIAL_COUNT"
            type="button"
            class="show_more_btn"
            @click="handleShowMore"
          >
            {{ hasExpanded ? t('home.allCategoriesBtn') : t('home.showMore', { count: STEP_COUNT }) }}
          </button>
        </template>
      </section>

      <!-- ===== 2. ENG ARZON MAHSULOTLAR ===== -->
      <section v-if="!store.loading && cheapestByCategory.length" class="products_section cheapest_section">
        <h2 class="section_title">{{ t('home.cheapestTitle') }}</h2>

        <div class="products_grid">
          <ProductCard
            v-for="item in cheapestByCategory"
            :key="`cheap-${item.id}`"
            :product="item"
          />
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.home {
  padding: 20px 0 60px;
  background: var(--main-background);
  min-height: 100vh;
}

/* ===== Hero Slider ===== */
.hero_slider {
  position: relative;
  width: 100%;
  height: 360px;
  border-radius: 16px;
  overflow: hidden;
  background: #e5e7eb;
  cursor: pointer;
  user-select: none;
  touch-action: pan-y;
}

.slider_track {
  display: flex;
  width: 100%;
  height: 100%;
  will-change: transform;
}

.slide_item {
  position: relative;
  min-width: 100%;
  flex-shrink: 0;
  height: 100%;
  display: block;
}

.slide_img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.slide_overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(0, 8, 153, 0.78) 0%,
    rgba(0, 8, 153, 0.28) 62%,
    transparent 100%
  );
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 60px;
  color: #ffffff;
  pointer-events: none;
}

.slide_title {
  font-size: 38px;
  font-weight: 700;
  max-width: 480px;
  line-height: 1.15;
  margin-bottom: 12px;
}

.slide_subtitle {
  font-size: 16px;
  opacity: 0.92;
  max-width: 400px;
}

.slider_arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.88);
  color: var(--main-black);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease;
  z-index: 2;
}

.slider_arrow:hover {
  background: #ffffff;
}

.slider_arrow.left {
  left: 16px;
}

.slider_arrow.right {
  right: 16px;
}

.slider_dots {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 2;
}

.dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.2s ease;
}

.dot.active {
  width: 22px;
  border-radius: 10px;
  background: #ffffff;
}

/* ===== Kichik kategoriyalar ===== */
.quick_categories {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
  margin-top: 18px;
}

.quick_cat_card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #ffffff;
  padding: 10px 14px;
  border-radius: 14px;
  color: var(--main-black);
  transition: background 0.2s ease, transform 0.2s ease;
  min-width: 0;
}

.quick_cat_card:hover {
  background: var(--main-blue);
  transform: translateY(-2px);
}

.quick_cat_img {
  width: 40px;
  height: 40px;
  object-fit: contain;
  border-radius: 8px;
  flex-shrink: 0;
}

.quick_cat_title {
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ===== Mahsulotlar bo'limi ===== */
.products_section {
  margin-top: 32px;
}

.cheapest_section {
  margin-top: 44px;
}

.section_title {
  display: inline-block;
  font-size: 24px;
  font-weight: 700;
  color: var(--main-black);
  margin-bottom: 18px;
}

.section_link {
  transition: color 0.2s ease;
}

.section_link:hover {
  color: var(--main-color);
}

.products_grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
}

.show_more_btn {
  display: block;
  width: 100%;
  max-width: 740px;
  height: 50px;
  margin: 26px auto 0;
  border: none;
  border-radius: 10px;
  background: #e0e3ea;
  color: var(--main-black);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.show_more_btn:hover {
  background: #d2d6e0;
}

/* ===== Skeleton ===== */
.skeleton_card {
  background: #ffffff;
  border-radius: 12px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.skeleton_img {
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 10px;
}

.skeleton_line {
  height: 14px;
  border-radius: 6px;
}

.w_35 { width: 35%; }
.w_50 { width: 50%; }
.w_90 { width: 90%; }

.skeleton_btn {
  width: 100%;
  height: 36px;
  border-radius: 8px;
  margin-top: 6px;
}

.shimmer {
  background: linear-gradient(90deg, #eff1f5 25%, #e2e6ed 50%, #eff1f5 75%);
  background-size: 200% 100%;
  animation: shimmer 1.25s infinite linear;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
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
@media (max-width: 1280px) {
  .products_grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .home {
    padding: 14px 0 40px;
  }

  .hero_slider {
    height: 260px;
  }

  .slide_overlay {
    padding: 0 36px;
  }

  .slide_title {
    font-size: 28px;
  }

  .quick_categories {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    max-width: 100%;
    width: 100%;
    gap: 10px;
    padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-x;
    scrollbar-width: none;
  }

  .quick_categories::-webkit-scrollbar {
    display: none;
  }

  .quick_cat_card {
    flex-shrink: 0;
    padding: 8px 14px;
  }

  .products_grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
}

@media (max-width: 768px) {
  .hero_slider {
    height: 210px;
    border-radius: 14px;
  }

  .slide_overlay {
    padding: 0 24px;
  }

  .slide_title {
    font-size: 22px;
    margin-bottom: 6px;
  }

  .slide_subtitle {
    font-size: 13.5px;
  }

  .slider_arrow {
    display: none;
  }

  .section_title {
    font-size: 20px;
    margin-bottom: 14px;
  }

  .products_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .home {
    padding: 12px 0 28px;
  }

  .hero_slider {
    height: 170px;
    border-radius: 12px;
  }

  .slide_overlay {
    padding: 0 18px;
  }

  .slide_title {
    font-size: 18px;
    margin-bottom: 4px;
  }

  .slide_subtitle {
    font-size: 12px;
  }

  .quick_cat_card {
    padding: 7px 11px;
    border-radius: 12px;
    gap: 8px;
  }

  .quick_cat_img {
    width: 32px;
    height: 32px;
  }

  .quick_cat_title {
    font-size: 12.5px;
  }

  .products_section {
    margin-top: 22px;
  }

  .cheapest_section {
    margin-top: 30px;
  }

  .section_title {
    font-size: 18px;
    margin-bottom: 12px;
  }

  .products_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .show_more_btn {
    height: 44px;
    font-size: 14px;
    margin-top: 18px;
  }
}
</style>
