<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useFavouritesStore } from '../stores/favourites'
import { useBasketStore } from '../stores/basket'
import { useOrdersStore } from '../stores/orders'

const { t } = useI18n()
const router = useRouter()

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
})

const ordersStore = useOrdersStore()
const basketStore = useBasketStore()
const favStore = useFavouritesStore()

const availableStock = computed(() => ordersStore.getAvailableStock(props.product))
const basketQty = computed(() => basketStore.getQuantity(props.product.id))
const isFav = computed(() => favStore.isFavourite(props.product.id))

const totalReviewsCount = computed(() => {
  const apiCount = props.product.reviews?.length || 0
  const userCount = ordersStore.getReviewsByProduct(props.product.id).length
  return apiCount + userCount
})

const productImages = computed(() => {
  if (props.product.images && props.product.images.length > 0) {
    return props.product.images
  }
  return [props.product.thumbnail]
})

// ===== Infinite Draggable Image Slider =====
const hasSlider = computed(() => productImages.value.length > 1)

const extendedImages = computed(() => {
  const imgs = productImages.value
  if (imgs.length <= 1) return imgs
  return [imgs[imgs.length - 1], ...imgs, imgs[0]]
})

const currentIndex = ref(productImages.value.length > 1 ? 1 : 0)
const isTransitioning = ref(false)
const isDragging = ref(false)
const dragOffset = ref(0)
let dragAxis = null
let dragStartX = 0
let dragStartY = 0
let hasDragged = false
let activePointerId = null

watch(
  () => props.product.id,
  () => {
    isTransitioning.value = false
    dragOffset.value = 0
    isDragging.value = false
    currentIndex.value = hasSlider.value ? 1 : 0
  }
)

const activeRealIndex = computed(() => {
  const len = productImages.value.length
  if (len <= 1) return 0
  if (currentIndex.value <= 0) return len - 1
  if (currentIndex.value >= len + 1) return 0
  return currentIndex.value - 1
})

const trackStyle = computed(() => {
  if (!hasSlider.value) return {}
  const baseTranslate = -(currentIndex.value * 100)
  return {
    transform: `translateX(calc(${baseTranslate}% + ${dragOffset.value}px))`,
    transition:
      isTransitioning.value && !isDragging.value
        ? 'transform 0.32s cubic-bezier(0.25, 0.8, 0.25, 1)'
        : 'none',
  }
})

const normalizeIfClone = () => {
  const len = productImages.value.length
  if (len <= 1) return
  if (currentIndex.value <= 0) {
    isTransitioning.value = false
    currentIndex.value = len
  } else if (currentIndex.value >= len + 1) {
    isTransitioning.value = false
    currentIndex.value = 1
  }
}

const nextSlide = () => {
  const len = productImages.value.length
  if (len <= 1) return
  if (currentIndex.value >= len + 1) {
    isTransitioning.value = false
    currentIndex.value = 1
  }
  isTransitioning.value = true
  currentIndex.value++
}

const prevSlide = () => {
  const len = productImages.value.length
  if (len <= 1) return
  if (currentIndex.value <= 0) {
    isTransitioning.value = false
    currentIndex.value = len
  }
  isTransitioning.value = true
  currentIndex.value--
}

const handleTransitionEnd = (e) => {
  if (e.propertyName !== 'transform') return
  normalizeIfClone()
}

const onPointerDown = (e) => {
  if (e.target.closest('.fav_btn') || e.button === 2) return
  if (!hasSlider.value) return

  normalizeIfClone()
  isDragging.value = true
  isTransitioning.value = false
  dragAxis = null
  dragStartX = e.clientX
  dragStartY = e.clientY
  dragOffset.value = 0
  hasDragged = false
  activePointerId = e.pointerId
}

const onPointerMove = (e) => {
  if (!isDragging.value) return
  const dx = e.clientX - dragStartX
  const dy = e.clientY - dragStartY

  if (!dragAxis) {
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      if (Math.abs(dx) > Math.abs(dy)) {
        dragAxis = 'x'
        hasDragged = true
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

const onPointerUp = (e) => {
  if (!isDragging.value) return

  try {
    if (activePointerId !== null) {
      e.currentTarget.releasePointerCapture?.(activePointerId)
    }
  } catch {}
  activePointerId = null

  const moved = dragOffset.value
  const threshold = 32

  isDragging.value = false
  dragOffset.value = 0
  dragAxis = null

  if (moved < -threshold) {
    nextSlide()
  } else if (moved > threshold) {
    prevSlide()
  } else {
    isTransitioning.value = true
  }
}

const onMediaClick = (e) => {
  if (e.target.closest('.fav_btn')) return
  if (hasDragged) {
    hasDragged = false
    return
  }
  router.push(`/product/${props.product.id}`)
}

const onHoverZoneEnter = (index) => {
  if (isDragging.value || !hasSlider.value) return
  isTransitioning.value = true
  currentIndex.value = index + 1
}

const resetImage = () => {
  if (isDragging.value || !hasSlider.value) return
  if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return
  isTransitioning.value = true
  currentIndex.value = 1
}

// ===== Narx hisoblash =====
const oldPrice = computed(() => {
  const discount = props.product.discountPercentage || 0
  if (!discount) return null
  return (props.product.price / (1 - discount / 100)).toFixed(2)
})

const monthlyPrice = computed(() => {
  return (props.product.price / 12).toFixed(2)
})

const handleCardQtyInput = (e) => {
  const digitsOnly = e.target.value.replace(/\D/g, '')
  const maxStock = availableStock.value

  if (maxStock <= 0) {
    basketStore.removeItem(props.product.id)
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
  basketStore.setQuantity(props.product.id, num)
}

const handleCardQtyBlur = (e) => {
  if (!e.target.value || Number(e.target.value) < 1) {
    basketStore.setQuantity(props.product.id, 1)
    e.target.value = '1'
  }
}
</script>

<template>
  <div class="product_card">
    <!-- Rasm va Cheksiz Slider qismi -->
    <div
      class="card_media"
      :class="{ draggable: hasSlider, dragging: isDragging }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @mouseleave="resetImage"
      @click="onMediaClick"
    >
      <div
        class="card_slider_track"
        :style="trackStyle"
        @transitionend="handleTransitionEnd"
      >
        <div
          v-for="(img, index) in extendedImages"
          :key="index"
          class="card_slide"
        >
          <img
            :src="img"
            :alt="product.title"
            class="card_img"
            draggable="false"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Desktop hover zonalari -->
      <div v-if="hasSlider" class="hover_zones">
        <div
          v-for="(img, index) in productImages"
          :key="index"
          class="hover_zone"
          @mouseenter="onHoverZoneEnter(index)"
        ></div>
      </div>

      <!-- Sevimlilar (Yurakcha) tugmasi -->
      <button
        type="button"
        class="fav_btn"
        :class="{ active: isFav }"
        :aria-label="t('nav.favourites')"
        @pointerdown.stop
        @click.stop.prevent="favStore.toggleFavourite(props.product)"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          :fill="isFav ? '#ff2d55' : 'none'"
          :stroke="isFav ? '#ff2d55' : 'currentColor'"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path
            d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
          />
        </svg>
      </button>
    </div>

    <!-- Slider indikator chiziqchalari -->
    <div v-if="hasSlider" class="slider_bars">
      <span
        v-for="(img, index) in productImages"
        :key="index"
        class="slider_bar"
        :class="{ active: index === activeRealIndex }"
      ></span>
    </div>

    <!-- Mahsulot ma'lumotlari -->
    <div class="card_body">
      <div class="price_row">
        <span class="current_price">${{ product.price }}</span>
        <span v-if="product.discountPercentage" class="discount_badge">
          ↓{{ Math.round(product.discountPercentage) }}%
        </span>
      </div>

      <span v-if="oldPrice" class="old_price">${{ oldPrice }}</span>

      <div class="installment_badge">${{ monthlyPrice }} {{ t('productCard.perMonth') }}</div>

      <RouterLink :to="`/product/${product.id}`" class="card_title">
        {{ product.title }}
      </RouterLink>

      <div class="card_rating">
        <span class="star">★</span>
        <span class="rating_val">{{ product.rating }}</span>
        <span class="reviews_count">
          ({{ t('productCard.reviews', { count: totalReviewsCount }) }})
        </span>
      </div>

      <button
        v-if="availableStock === 0"
        type="button"
        class="add_basket_btn out_of_stock"
        disabled
      >
        <span>{{ t('productCard.outOfStock') }}</span>
      </button>

      <button
        v-else-if="basketQty === 0"
        type="button"
        class="add_basket_btn"
        @click.stop.prevent="basketStore.addToBasket(product)"
      >
        <BasketIcon class="btn_icon" />
        <span>{{ t('productCard.addToBasket') }}</span>
      </button>

      <div v-else class="card_qty_control" @click.stop.prevent>
        <button
          type="button"
          class="card_qty_btn"
          @click="basketStore.decreaseQty(product.id)"
        >
          −
        </button>

        <input
          type="text"
          inputmode="numeric"
          class="card_qty_input"
          :value="basketQty"
          @input="handleCardQtyInput"
          @blur="handleCardQtyBlur"
        />

        <button
          type="button"
          class="card_qty_btn"
          :disabled="basketQty >= availableStock"
          @click="basketStore.increaseQty(product.id)"
        >
          +
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product_card {
  width: 100%;
  padding: 8px;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 12px;
  transition: box-shadow 0.2s ease;
  min-width: 0;
}

.product_card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

/* ===== Rasm va Infinite Slider ===== */
.card_media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  background: #f2f4f7;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  user-select: none;
  touch-action: pan-y;
}

.card_media.dragging {
  cursor: grabbing;
}

.card_slider_track {
  display: flex;
  width: 100%;
  height: 100%;
  will-change: transform;
}

.card_slide {
  min-width: 100%;
  width: 100%;
  height: 100%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card_img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 10px;
  pointer-events: none;
  user-select: none;
  transition: transform 0.2s ease;
}

.card_media:hover .card_img {
  transform: scale(1.03);
}

.card_media.dragging .card_img {
  transform: none;
}

.hover_zones {
  position: absolute;
  inset: 0;
  display: flex;
  z-index: 2;
}

.hover_zone {
  flex: 1;
  height: 100%;
}

/* Yurakcha tugmasi */
.fav_btn {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 4;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  color: var(--main-black);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.fav_btn:hover {
  transform: scale(1.1);
}

/* Pastki indikator chiziqchalari */
.slider_bars {
  display: flex;
  gap: 3px;
  margin-top: 5px;
  opacity: 0.45;
  transition: opacity 0.2s ease;
}

.product_card:hover .slider_bars {
  opacity: 1;
}

.slider_bar {
  flex: 1;
  height: 2.5px;
  border-radius: 4px;
  background: #e2e4e8;
  transition: background 0.2s ease;
}

.slider_bar.active {
  background: var(--main-color);
}

/* ===== Matn va Narx qismi ===== */
.card_body {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 3px;
  padding-top: 6px;
}

.price_row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.current_price {
  font-size: 15px;
  font-weight: 700;
  color: var(--main-black);
}

.discount_badge {
  font-size: 11px;
  font-weight: 600;
  color: #ff1a75;
}

.old_price {
  font-size: 11px;
  color: #8b8e99;
  text-decoration: line-through;
}

.installment_badge {
  align-self: flex-start;
  background: #ffff00;
  color: var(--main-black);
  font-size: 11px;
  font-weight: 500;
  padding: 2px 5px;
  border-radius: 4px;
  margin: 2px 0;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card_title {
  font-size: 12.5px;
  font-weight: 400;
  color: var(--main-black);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 32px;
  transition: color 0.15s;
}

.card_title:hover {
  color: var(--main-color);
}

.card_rating {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  margin-bottom: 6px;
  margin-top: auto;
  min-width: 0;
}

.star {
  color: #ffb54c;
  font-size: 13px;
  flex-shrink: 0;
}

.rating_val {
  color: var(--main-black);
  font-weight: 500;
  flex-shrink: 0;
}

.reviews_count {
  color: #8b8e99;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Pastki asosiy tugma */
.add_basket_btn {
  width: 100%;
  height: 34px;
  border: none;
  border-radius: 8px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: opacity 0.2s ease;
  padding: 0 6px;
}

.add_basket_btn:hover:not(:disabled) {
  opacity: 0.9;
}

.add_basket_btn.out_of_stock {
  background: #e5e7eb;
  color: #6b7280;
  cursor: not-allowed;
  font-size: 12px;
}

.btn_icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.card_qty_control {
  width: 100%;
  height: 34px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  background: #ffffff;
}

.card_qty_btn {
  width: 34px;
  height: 100%;
  border: none;
  background: transparent;
  font-size: 16px;
  font-weight: 600;
  color: var(--main-black);
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;
}

.card_qty_btn:hover:not(:disabled) {
  background: #f2f4f7;
}

.card_qty_btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.card_qty_input {
  flex: 1;
  min-width: 28px;
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--main-black);
  background: transparent;
}

@media (hover: none), (max-width: 1024px) {
  .hover_zones {
    display: none;
  }

  .slider_bars {
    opacity: 1;
  }

  .card_media:hover .card_img {
    transform: none;
  }
}

@media (max-width: 480px) {
  .product_card {
    padding: 6px;
    border-radius: 10px;
  }

  .card_img {
    padding: 6px;
  }

  .fav_btn {
    top: 6px;
    right: 6px;
    width: 28px;
    height: 28px;
  }

  .current_price {
    font-size: 14px;
  }

  .installment_badge {
    font-size: 10px;
  }

  .card_title {
    font-size: 12px;
    min-height: 31px;
  }

  .add_basket_btn {
    height: 32px;
    font-size: 12px;
  }

  .card_qty_control {
    height: 32px;
  }

  .card_qty_btn {
    width: 30px;
  }
}
</style>
