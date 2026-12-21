<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProductsStore } from '../stores/products'
import { useFavouritesStore } from '../stores/favourites'
import { useBasketStore } from '../stores/basket'
import { useOrdersStore } from '../stores/orders'
import { formatLocalizedDate } from '../utils/formatDate'

const { t, locale } = useI18n()
const ordersStore = useOrdersStore()
const basketStore = useBasketStore()
const favStore = useFavouritesStore()
const route = useRoute()
const router = useRouter()
const store = useProductsStore()

const product = computed(() => store.currentProduct)
const availableStock = computed(() => ordersStore.getAvailableStock(product.value))

// ===== Rasmlar galereyasi (Cheksiz draggable slider) =====
const galleryImages = computed(() => {
  if (!product.value) return []
  if (product.value.images?.length) return product.value.images
  return [product.value.thumbnail]
})

const hasGallerySlider = computed(() => galleryImages.value.length > 1)

const extendedGallery = computed(() => {
  const imgs = galleryImages.value
  if (imgs.length <= 1) return imgs
  return [imgs[imgs.length - 1], ...imgs, imgs[0]]
})

const trackIndex = ref(1)
const isTransitioning = ref(false)
const isDragging = ref(false)
const dragOffset = ref(0)
let dragAxis = null
let dragStartX = 0
let dragStartY = 0
let activePointerId = null

const activeImageIndex = computed(() => {
  const len = galleryImages.value.length
  if (len <= 1) return 0
  if (trackIndex.value <= 0) return len - 1
  if (trackIndex.value >= len + 1) return 0
  return trackIndex.value - 1
})

const galleryTrackStyle = computed(() => {
  if (!hasGallerySlider.value) return {}
  const baseTranslate = -(trackIndex.value * 100)
  return {
    transform: `translateX(calc(${baseTranslate}% + ${dragOffset.value}px))`,
    transition:
      isTransitioning.value && !isDragging.value
        ? 'transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)'
        : 'none',
  }
})

const normalizeGalleryClone = () => {
  const len = galleryImages.value.length
  if (len <= 1) return
  if (trackIndex.value <= 0) {
    isTransitioning.value = false
    trackIndex.value = len
  } else if (trackIndex.value >= len + 1) {
    isTransitioning.value = false
    trackIndex.value = 1
  }
}

const selectImage = (index) => {
  if (!hasGallerySlider.value) return
  isTransitioning.value = true
  trackIndex.value = index + 1
}

const nextImage = () => {
  const len = galleryImages.value.length
  if (len <= 1) return
  if (trackIndex.value >= len + 1) {
    isTransitioning.value = false
    trackIndex.value = 1
  }
  isTransitioning.value = true
  trackIndex.value++
}

const prevImage = () => {
  const len = galleryImages.value.length
  if (len <= 1) return
  if (trackIndex.value <= 0) {
    isTransitioning.value = false
    trackIndex.value = len
  }
  isTransitioning.value = true
  trackIndex.value--
}

const handleGalleryTransitionEnd = (e) => {
  if (e.propertyName !== 'transform') return
  normalizeGalleryClone()
}

const onGalleryPointerDown = (e) => {
  if (!hasGallerySlider.value || e.target.closest('.gallery_arrow') || e.target.closest('.gallery_dots')) return
  if (e.button === 2) return

  normalizeGalleryClone()
  isDragging.value = true
  isTransitioning.value = false
  dragAxis = null
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragOffset.value = 0
  activePointerId = e.pointerId
}

const onGalleryPointerMove = (e) => {
  if (!isDragging.value) return
  const dx = e.clientX - dragStartX
  const dy = e.clientY - dragStartY

  if (!dragAxis) {
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      if (Math.abs(dx) > Math.abs(dy)) {
        dragAxis = 'x'
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId)
        } catch {}
      } else {
        dragAxis = 'y'
        isDragging.value = false
        dragOffset.value = 0
        return
      }
    } else {
      return
    }
  }

  if (dragAxis === 'x') {
    dragOffset.value = dx
  }
}

const onGalleryPointerUp = (e) => {
  if (!isDragging.value) return

  try {
    if (activePointerId !== null) {
      e.currentTarget.releasePointerCapture?.(activePointerId)
    }
  } catch {}
  activePointerId = null

  const moved = dragOffset.value
  const threshold = 40

  isDragging.value = false
  dragOffset.value = 0
  dragAxis = null

  if (moved < -threshold) {
    nextImage()
  } else if (moved > threshold) {
    prevImage()
  } else {
    isTransitioning.value = true
  }
}

watch(galleryImages, (imgs) => {
  isTransitioning.value = false
  dragOffset.value = 0
  trackIndex.value = imgs.length > 1 ? 1 : 0
})

// DummyJSON sharhlari + foydalanuvchi yozgan sharhlar
const allReviews = computed(() => {
  if (!product.value) return []
  const userReviews = ordersStore.getReviewsByProduct(product.value.id)
  const apiReviews = product.value.reviews || []
  return [...userReviews, ...apiReviews]
})

// ===== Narx va muddatli to'lov =====
const oldPrice = computed(() => {
  if (!product.value) return 0
  const discount = product.value.discountPercentage || 0
  if (discount <= 0) return product.value.price
  return (product.value.price / (1 - discount / 100)).toFixed(2)
})

const installmentMonths = [3, 6, 12, 24]
const selectedMonths = ref(3)

const monthlyPayment = computed(() => {
  if (!product.value) return '0.00'
  return (product.value.price / selectedMonths.value).toFixed(2)
})

// ===== Interaktiv tugmalar =====
const isFavourite = computed(() => {
  return product.value ? favStore.isFavourite(product.value.id) : false
})

const toggleFavourite = () => {
  if (!product.value) return
  favStore.toggleFavourite(product.value)
}

const basketQty = computed(() => {
  return product.value ? basketStore.getQuantity(product.value.id) : 0
})

const handleAddToCart = () => {
  if (!product.value || availableStock.value <= 0) return
  basketStore.addToBasket(product.value)
}

const handleOneClickBuy = () => {
  if (!product.value || availableStock.value <= 0) return
  if (basketQty.value === 0) {
    basketStore.addToBasket(product.value)
  }
  router.push('/basket')
}

const handleQtyInput = (e) => {
  if (!product.value) return
  const digitsOnly = e.target.value.replace(/\D/g, '')
  const maxStock = availableStock.value

  if (maxStock <= 0) {
    basketStore.removeItem(product.value.id)
    return
  }

  if (digitsOnly === '') {
    e.target.value = ''
    return
  }

  let num = Number(digitsOnly)
  if (num < 1) num = 1
  if (num > maxStock) num = maxStock

  e.target.value = String(num)
  basketStore.setQuantity(product.value.id, num)
}

const handleQtyBlur = (e) => {
  if (!product.value) return
  if (!e.target.value || Number(e.target.value) < 1) {
    basketStore.setQuantity(product.value.id, 1)
    e.target.value = '1'
  }
}

const copiedSku = ref(false)
const copySku = () => {
  if (!product.value?.sku) return
  navigator.clipboard?.writeText(product.value.sku)
  copiedSku.value = true
  setTimeout(() => {
    copiedSku.value = false
  }, 1500)
}

const formatDate = (dateStr) => formatLocalizedDate(dateStr, locale.value, false)

const errorMessage = computed(() => {
  if (!store.error) return ''
  return store.error.startsWith('errors.') ? t(store.error) : store.error
})

const loadProduct = async () => {
  isTransitioning.value = false
  trackIndex.value = 1
  selectedMonths.value = 3
  await store.fetchProductById(route.params.id)
}

onMounted(loadProduct)
watch(() => route.params.id, loadProduct)
</script>

<template>
  <main class="product_page">
    <div class="container">
      <!-- Yuklanish holati (Skeleton) -->
      <div v-if="store.productLoading" class="product_skeleton">
        <div class="sk_gallery shimmer"></div>
        <div class="sk_info">
          <div class="sk_line w_80 shimmer"></div>
          <div class="sk_line w_40 shimmer"></div>
          <div class="sk_line w_100 shimmer"></div>
          <div class="sk_line w_90 shimmer"></div>
        </div>
        <div class="sk_buy shimmer"></div>
      </div>

      <!-- Xatolik -->
      <div v-else-if="store.error" class="status_box">
        <p>{{ errorMessage }}</p>
        <RouterLink to="/" class="back_home_btn">{{ t('product.backHome') }}</RouterLink>
      </div>

      <!-- Asosiy kontent -->
      <template v-else-if="product">
        <!-- Breadcrumb -->
        <nav class="breadcrumb">
          <RouterLink to="/" class="bc_link">{{ t('nav.home') }}</RouterLink>
          <span class="bc_sep">›</span>
          <RouterLink to="/category" class="bc_link">{{ t('product.allCategories') }}</RouterLink>
          <span class="bc_sep">›</span>
          <RouterLink :to="`/category/${product.category}`" class="bc_link bc_cap">
            {{ product.category }}
          </RouterLink>
          <span class="bc_sep">›</span>
          <span class="bc_current">{{ product.title }}</span>
        </nav>

        <!-- 3 ustunli asosiy blok -->
        <div class="product_layout">
          <!-- 1-ustun: Rasmlar galereyasi (Cheksiz draggable slider) -->
          <section class="gallery_section">
            <div class="thumbs_list">
              <button
                v-for="(img, index) in galleryImages"
                :key="index"
                type="button"
                class="thumb_btn"
                :class="{ active: index === activeImageIndex }"
                @click="selectImage(index)"
              >
                <img :src="img" :alt="`${product.title} ${index + 1}`" />
              </button>
            </div>

            <div
              class="main_image_box"
              :class="{ draggable: hasGallerySlider, dragging: isDragging }"
              @pointerdown="onGalleryPointerDown"
              @pointermove="onGalleryPointerMove"
              @pointerup="onGalleryPointerUp"
              @pointercancel="onGalleryPointerUp"
            >
              <div
                class="gallery_track"
                :style="galleryTrackStyle"
                @transitionend="handleGalleryTransitionEnd"
              >
                <div
                  v-for="(img, idx) in extendedGallery"
                  :key="idx"
                  class="gallery_slide"
                >
                  <img :src="img" :alt="product.title" class="main_image" draggable="false" />
                </div>
              </div>

              <button
                v-if="hasGallerySlider"
                type="button"
                class="gallery_arrow left"
                :aria-label="t('product.prevImage')"
                @click.stop="prevImage"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <button
                v-if="hasGallerySlider"
                type="button"
                class="gallery_arrow right"
                :aria-label="t('product.nextImage')"
                @click.stop="nextImage"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>

              <div v-if="hasGallerySlider" class="gallery_dots">
                <button
                  v-for="(img, idx) in galleryImages"
                  :key="idx"
                  type="button"
                  class="g_dot"
                  :class="{ active: idx === activeImageIndex }"
                  @click.stop="selectImage(idx)"
                ></button>
              </div>
            </div>
          </section>

          <!-- 2-ustun: Mahsulot nomi va qisqa ma'lumotlari -->
          <section class="info_section">
            <h1 class="product_title">{{ product.title }}</h1>

            <div class="badges_row">
              <span v-if="product.brand" class="brand_badge">
                ✓ {{ product.brand }}
              </span>
              <span class="original_badge">{{ t('product.original') }}</span>
            </div>

            <div class="rating_row">
              <span class="stars">
                <span
                  v-for="n in 5"
                  :key="n"
                  class="star"
                  :class="{ filled: n <= Math.round(product.rating) }"
                >
                  ★
                </span>
              </span>
              <a href="#reviews" class="rating_link">
                {{ product.rating }} ({{ t('product.reviewsCount', { count: allReviews.length }) }})
              </a>
              <span class="meta_dot">•</span>
              <span class="stock_text" :class="{ out: availableStock === 0 }">
                {{ availableStock === 0 ? t('product.outOfStock') : t('product.inStock', { count: availableStock }) }}
              </span>
            </div>

            <div class="short_specs">
              <div class="spec_row">
                <span class="spec_label">{{ t('product.category') }}</span>
                <RouterLink :to="`/category/${product.category}`" class="spec_link bc_cap">
                  {{ product.category }}
                </RouterLink>
              </div>
              <div v-if="product.brand" class="spec_row">
                <span class="spec_label">{{ t('product.brand') }}</span>
                <span class="spec_val">{{ product.brand }}</span>
              </div>
              <div v-if="product.warrantyInformation" class="spec_row">
                <span class="spec_label">{{ t('product.warranty') }}</span>
                <span class="spec_val">{{ product.warrantyInformation }}</span>
              </div>
              <div v-if="product.shippingInformation" class="spec_row">
                <span class="spec_label">{{ t('product.shipping') }}</span>
                <span class="spec_val">{{ product.shippingInformation }}</span>
              </div>
            </div>

            <p class="short_desc">{{ product.description }}</p>
          </section>

          <!-- 3-ustun: Xarid qilish (Sticky) -->
          <aside class="buy_sidebar">
            <div class="buy_card">
              <div class="price_header">
                <span class="current_price">${{ product.price }}</span>
                <span v-if="product.discountPercentage" class="discount_pill">
                  -{{ Math.round(product.discountPercentage) }}%
                </span>
              </div>
              <span v-if="product.discountPercentage" class="old_price">
                ${{ oldPrice }}
              </span>

              <!-- Muddatli to'lov -->
              <div class="installment_box">
                <div class="installment_tabs">
                  <button
                    v-for="m in installmentMonths"
                    :key="m"
                    type="button"
                    class="inst_tab"
                    :class="{ active: selectedMonths === m }"
                    @click="selectedMonths = m"
                  >
                    {{ t('product.months', { count: m }) }}
                  </button>
                </div>
                <div class="installment_result">
                  <span class="inst_badge">${{ monthlyPayment }}</span>
                  <span class="inst_mult">× {{ t('product.months', { count: selectedMonths }) }}</span>
                </div>
              </div>

              <!-- Tugmalar -->
              <div class="action_row">
                <button
                  type="button"
                  class="one_click_btn"
                  :disabled="availableStock === 0"
                  @click="handleOneClickBuy"
                >
                  {{ t('product.oneClickBuy') }}
                </button>
                <button
                  type="button"
                  class="fav_btn"
                  :class="{ active: isFavourite }"
                  :aria-label="t('product.addToFav')"
                  @click="toggleFavourite"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    :fill="isFavourite ? 'currentColor' : 'none'"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                    />
                  </svg>
                </button>
              </div>

              <button
                v-if="availableStock === 0"
                type="button"
                class="add_cart_btn out_of_stock"
                disabled
              >
                <span>{{ t('product.outOfStock') }}</span>
              </button>

              <button
                v-else-if="basketQty === 0"
                type="button"
                class="add_cart_btn"
                @click="handleAddToCart"
              >
                <span>{{ t('product.addToBasket') }}</span>
                <small>{{ t('product.deliverTomorrow') }}</small>
              </button>

              <div v-else class="in_cart_row">
                <div class="pv_qty_control">
                  <button
                    type="button"
                    class="pv_qty_btn"
                    @click="basketStore.decreaseQty(product.id)"
                  >
                    −
                  </button>
                  <input
                    type="text"
                    inputmode="numeric"
                    class="pv_qty_input"
                    :value="basketQty"
                    @input="handleQtyInput"
                    @blur="handleQtyBlur"
                  />
                  <button
                    type="button"
                    class="pv_qty_btn"
                    :disabled="basketQty >= availableStock"
                    @click="basketStore.increaseQty(product.id)"
                  >
                    +
                  </button>
                </div>

                <RouterLink to="/basket" class="go_basket_btn">
                  {{ t('product.goToBasket') }}
                </RouterLink>
              </div>

              <p class="availability_note">
                {{ availableStock === 0 ? t('product.outOfStock') : t('product.availableNote', { count: availableStock }) }}
              </p>
            </div>

            <!-- Yetkazib berish -->
            <div class="info_card">
              <h3 class="info_card_title">{{ t('product.deliveryTitle') }}</h3>
              <p class="info_card_sub">
                <strong>{{ product.shippingInformation || t('product.deliveryDefault') }}</strong>
              </p>
              <p class="info_card_text">{{ t('product.deliveryDesc') }}</p>
              <div class="info_divider"></div>
              <p class="info_card_sub"><strong>{{ t('product.tryOnTitle') }}</strong></p>
              <p class="info_card_text">{{ t('product.tryOnDesc') }}</p>
            </div>

            <!-- Qaytarish va kafolat -->
            <div class="info_card">
              <h3 class="info_card_title">{{ t('product.returnTitle') }}</h3>
              <p class="info_card_sub">
                <strong>{{ product.returnPolicy || t('product.returnDefault') }}</strong>
              </p>
              <p class="info_card_text">{{ t('product.returnDesc') }}</p>
            </div>
          </aside>
        </div>

        <!-- ===== SHARHLAR BO'LIMI ===== -->
        <section id="reviews" class="reviews_section">
          <div class="reviews_header">
            <span class="reviews_score">{{ product.rating }}</span>
            <span class="stars large">
              <span
                v-for="n in 5"
                :key="n"
                class="star"
                :class="{ filled: n <= Math.round(product.rating) }"
              >
                ★
              </span>
            </span>
            <span class="reviews_count">
              {{ t('product.reviewsCount', { count: allReviews.length }) }}
            </span>
          </div>

          <div v-if="allReviews.length" class="reviews_grid">
            <article v-for="(review, index) in allReviews" :key="review.id || index" class="review_card">
              <div class="review_top">
                <div class="reviewer_wrap">
                  <h4 class="reviewer_name">
                    {{ review.reviewerName }}
                    <span v-if="review.isUserReview" class="my_review_badge">
                      {{ t('product.myReview') }}
                    </span>
                  </h4>
                  <span class="review_date">{{ formatDate(review.date) }}</span>
                </div>
                <span class="stars">
                  <span v-for="n in 5" :key="n" class="star" :class="{ filled: n <= review.rating }">
                    ★
                  </span>
                </span>
              </div>
              <p class="review_comment">{{ review.comment }}</p>
            </article>
          </div>
          <p v-else class="empty_reviews">{{ t('product.noReviews') }}</p>
        </section>

        <!-- ===== MAHSULOT TAVSIFI ===== -->
        <section class="description_section">
          <div class="desc_badge">{{ t('product.descriptionBadge') }}</div>

          <div v-if="product.sku" class="sku_row">
            <span class="sku_label">{{ t('product.sku') }}</span>
            <button type="button" class="sku_copy_btn" @click="copySku">
              {{ product.sku }}
              <span v-if="copiedSku" class="copied_tag">{{ t('product.copied') }}</span>
            </button>
          </div>

          <p class="full_description">{{ product.description }}</p>
        </section>
      </template>
    </div>
  </main>
</template>

<style scoped>
.product_page {
  padding: 20px 0 60px;
  background: #ffffff;
  min-height: 100vh;
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--main-gray);
  margin-bottom: 20px;
}

.bc_link {
  color: var(--main-gray);
  transition: color 0.15s;
}

.bc_link:hover {
  color: var(--main-color);
}

.bc_cap {
  text-transform: capitalize;
}

.bc_current {
  color: var(--main-black);
  font-weight: 500;
}

.product_layout {
  display: grid;
  grid-template-columns: minmax(320px, 450px) minmax(0, 1fr) 330px;
  gap: 28px;
  align-items: start;
}

/* ===== Galereya ===== */
.gallery_section {
  display: flex;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
}

.thumbs_list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 68px;
  flex-shrink: 0;
}

.thumb_btn {
  width: 68px;
  height: 82px;
  padding: 4px;
  border-radius: 10px;
  border: 2px solid transparent;
  background: #f2f4f7;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.2s;
  flex-shrink: 0;
}

.thumb_btn.active {
  border-color: var(--main-color);
}

.thumb_btn img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.main_image_box {
  position: relative;
  flex: 1;
  aspect-ratio: 3 / 4;
  background: #f2f4f7;
  border-radius: 16px;
  overflow: hidden;
  min-width: 0;
  user-select: none;
  touch-action: pan-y;
}

.main_image_box.draggable {
  cursor: grab;
}

.main_image_box.dragging {
  cursor: grabbing;
}

.gallery_track {
  display: flex;
  width: 100%;
  height: 100%;
  will-change: transform;
}

.gallery_slide {
  min-width: 100%;
  width: 100%;
  height: 100%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main_image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 16px;
  pointer-events: none;
  user-select: none;
}

.gallery_arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.92);
  color: var(--main-black);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  z-index: 3;
}

.gallery_arrow.left { left: 12px; }
.gallery_arrow.right { right: 12px; }

.gallery_dots {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 6px;
  z-index: 3;
}

.g_dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: all 0.2s;
}

.g_dot.active {
  width: 20px;
  background: var(--main-color);
}

/* ===== Info ===== */
.info_section {
  min-width: 0;
}

.product_title {
  font-size: 24px;
  font-weight: 600;
  color: var(--main-black);
  line-height: 1.3;
  margin-bottom: 12px;
}

.badges_row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.brand_badge {
  font-size: 12px;
  font-weight: 600;
  color: #16a34a;
  background: #dcfce7;
  padding: 4px 10px;
  border-radius: 6px;
}

.original_badge {
  font-size: 11px;
  font-weight: 700;
  color: #15803d;
  letter-spacing: 0.4px;
}

.rating_row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--main-gray);
  margin-bottom: 20px;
}

.stock_text.out {
  color: #ff1a75;
  font-weight: 500;
}

.stars {
  display: inline-flex;
  gap: 2px;
  font-size: 15px;
  flex-shrink: 0;
}

.stars.large {
  font-size: 20px;
}

.star {
  color: #d1d5db;
}

.star.filled {
  color: #f59e0b;
}

.rating_link {
  color: var(--main-gray);
  text-decoration: underline;
}

.short_specs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 0;
  border-top: 1px solid #f0f2f5;
  border-bottom: 1px solid #f0f2f5;
  margin-bottom: 18px;
}

.spec_row {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.spec_label {
  color: var(--main-gray);
  min-width: 90px;
  flex-shrink: 0;
}

.spec_val {
  color: var(--main-black);
  font-weight: 500;
}

.spec_link {
  color: var(--main-color);
  font-weight: 500;
}

.short_desc {
  font-size: 14.5px;
  line-height: 1.6;
  color: #374151;
}

/* ===== Sidebar ===== */
.buy_sidebar {
  position: sticky;
  top: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.buy_card,
.info_card {
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  padding: 18px;
  background: #ffffff;
}

.price_header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.current_price {
  font-size: 28px;
  font-weight: 700;
  color: var(--main-black);
}

.discount_pill {
  font-size: 12px;
  font-weight: 700;
  color: #ff1a75;
  background: #ffe4ef;
  padding: 3px 8px;
  border-radius: 6px;
}

.old_price {
  display: inline-block;
  font-size: 14px;
  color: var(--main-gray);
  text-decoration: line-through;
  margin-top: 2px;
  margin-bottom: 16px;
}

.installment_box {
  background: #f5f6f8;
  border-radius: 12px;
  padding: 10px;
  margin-bottom: 14px;
}

.installment_tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: 10px;
}

.inst_tab {
  border: none;
  background: transparent;
  padding: 6px 2px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  color: var(--main-gray);
  cursor: pointer;
  transition: all 0.15s;
}

.inst_tab.active {
  background: #ffffff;
  color: var(--main-black);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.installment_result {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inst_badge {
  background: #ffea00;
  color: var(--main-black);
  font-size: 14px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 8px;
}

.inst_mult {
  font-size: 13px;
  color: var(--main-gray);
}

.action_row {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.one_click_btn {
  flex: 1;
  height: 46px;
  border: none;
  border-radius: 10px;
  background: #f0f1f4;
  color: var(--main-black);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.one_click_btn:hover:not(:disabled) {
  background: #e2e4ea;
}

.one_click_btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.fav_btn {
  width: 46px;
  height: 46px;
  border: none;
  border-radius: 10px;
  background: #f0f1f4;
  color: var(--main-black);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.15s, background 0.15s;
}

.fav_btn.active {
  color: #ff1a75;
  background: #ffe4ef;
}

.add_cart_btn {
  width: 100%;
  height: 54px;
  border: none;
  border-radius: 12px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.2s;
}

.add_cart_btn:hover:not(:disabled) {
  opacity: 0.92;
}

.add_cart_btn.out_of_stock {
  background: #e5e7eb;
  color: #6b7280;
  cursor: not-allowed;
}

.add_cart_btn small {
  font-size: 11.5px;
  font-weight: 400;
  opacity: 0.85;
}

.in_cart_row {
  display: flex;
  gap: 10px;
}

.pv_qty_control {
  flex: 1;
  height: 48px;
  border: 1px solid #d0d5dd;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
}

.pv_qty_btn {
  width: 44px;
  height: 100%;
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
  flex-shrink: 0;
}

.pv_qty_btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.pv_qty_input {
  flex: 1;
  min-width: 36px;
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  color: var(--main-black);
  background: transparent;
}

.go_basket_btn {
  height: 48px;
  padding: 0 22px;
  border-radius: 10px;
  background: var(--main-blue);
  color: var(--main-color);
  font-size: 14.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.availability_note {
  margin-top: 12px;
  font-size: 13px;
  color: var(--main-gray);
}

.info_card_title {
  font-size: 16px;
  font-weight: 700;
  color: var(--main-black);
  margin-bottom: 10px;
}

.info_card_sub {
  font-size: 14px;
  color: var(--main-black);
  margin-bottom: 4px;
}

.info_card_text {
  font-size: 13px;
  color: var(--main-gray);
  line-height: 1.45;
}

.info_divider {
  height: 1px;
  background: #f0f2f5;
  margin: 12px 0;
}

/* ===== Sharhlar ===== */
.reviews_section {
  margin-top: 44px;
  padding-top: 28px;
  border-top: 1px solid #f0f2f5;
}

.reviews_header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.reviews_score {
  font-size: 28px;
  font-weight: 700;
  color: var(--main-black);
}

.reviews_count {
  font-size: 14px;
  color: var(--main-gray);
}

.reviews_grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.review_card {
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 16px;
}

.review_top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 10px;
}

.reviewer_wrap {
  min-width: 0;
}

.reviewer_name {
  font-size: 14px;
  font-weight: 600;
  color: var(--main-black);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.my_review_badge {
  font-size: 11px;
  font-weight: 600;
  color: var(--main-color);
  background: var(--main-blue);
  padding: 2px 7px;
  border-radius: 6px;
}

.review_date {
  font-size: 12px;
  color: var(--main-gray);
}

.review_comment {
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
  word-break: break-word;
}

.empty_reviews {
  color: var(--main-gray);
  font-size: 14px;
}

/* ===== Tavsif ===== */
.description_section {
  margin-top: 36px;
  padding-top: 24px;
  border-top: 1px solid #f0f2f5;
  max-width: 820px;
}

.desc_badge {
  display: inline-block;
  padding: 8px 18px;
  background: var(--main-black);
  color: #ffffff;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 16px;
}

.sku_row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 14px;
  margin-bottom: 14px;
}

.sku_label {
  color: var(--main-gray);
}

.sku_copy_btn {
  border: none;
  background: transparent;
  color: var(--main-color);
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.copied_tag {
  font-size: 12px;
  color: #16a34a;
  background: #dcfce7;
  padding: 2px 8px;
  border-radius: 6px;
}

.full_description {
  font-size: 15px;
  line-height: 1.7;
  color: #374151;
}

/* ===== Skeleton ===== */
.product_skeleton {
  display: grid;
  grid-template-columns: 440px minmax(0, 1fr) 330px;
  gap: 28px;
}

.sk_gallery { height: 480px; border-radius: 16px; }
.sk_info { display: flex; flex-direction: column; gap: 14px; }
.sk_line { height: 20px; border-radius: 6px; }
.w_40 { width: 40%; }
.w_80 { width: 80%; }
.w_90 { width: 90%; }
.w_100 { width: 100%; }
.sk_buy { height: 360px; border-radius: 16px; }

.shimmer {
  background: linear-gradient(90deg, #eff1f5 25%, #e2e6ed 50%, #eff1f5 75%);
  background-size: 200% 100%;
  animation: shimmer 1.25s infinite linear;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.status_box {
  text-align: center;
  padding: 60px 0;
  color: var(--main-gray);
}

.back_home_btn {
  display: inline-block;
  margin-top: 14px;
  padding: 10px 20px;
  border-radius: 8px;
  background: var(--main-color);
  color: #ffffff;
}

/* ===== Responsive ===== */
@media (max-width: 1120px) {
  .product_layout,
  .product_skeleton {
    grid-template-columns: minmax(0, 1fr) 320px;
  }

  .info_section {
    grid-column: 1 / -1;
    order: 2;
  }

  .buy_sidebar {
    order: 1;
  }

  .reviews_grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .product_page {
    padding: 14px 0 36px;
  }

  .product_layout,
  .product_skeleton {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }

  .gallery_section {
    flex-direction: column-reverse;
  }

  .thumbs_list {
    flex-direction: row;
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;
  }

  .thumb_btn {
    width: 60px;
    height: 70px;
  }

  .main_image_box {
    aspect-ratio: 4 / 4;
    max-height: 380px;
    width: 100%;
  }

  .buy_sidebar {
    position: static;
    order: 2;
  }

  .info_section {
    order: 1;
  }

  .reviews_grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 480px) {
  .breadcrumb {
    font-size: 12px;
    margin-bottom: 14px;
  }

  .product_title {
    font-size: 19px;
  }

  .current_price {
    font-size: 24px;
  }

  .buy_card,
  .info_card {
    padding: 14px;
    border-radius: 14px;
  }

  .one_click_btn {
    font-size: 13px;
    height: 44px;
  }

  .fav_btn {
    width: 44px;
    height: 44px;
  }

  .pv_qty_btn {
    width: 38px;
  }

  .go_basket_btn {
    padding: 0 16px;
    font-size: 13.5px;
  }

  .reviews_score {
    font-size: 24px;
  }

  .full_description {
    font-size: 14px;
  }
}
</style>
