<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useOrdersStore } from '../stores/orders'
import { useUserStore } from '../stores/user'
import { formatLocalizedDate } from '../utils/formatDate'

const { t, locale } = useI18n()
const ordersStore = useOrdersStore()
const userStore = useUserStore()

const isModalOpen = ref(false)
const activeOrderId = ref(null)
const activeProduct = ref(null)

const rating = ref(5)
const hoverRating = ref(0)
const reviewerName = ref(userStore.profile.name || 'kh1kmatof')
const comment = ref('')
const formError = ref('')

const openReviewModal = (orderId, item) => {
  activeOrderId.value = orderId
  activeProduct.value = item
  rating.value = 5
  hoverRating.value = 0
  reviewerName.value = userStore.profile.name || 'kh1kmatof'
  comment.value = ''
  formError.value = ''
  isModalOpen.value = true
}

const closeReviewModal = () => {
  isModalOpen.value = false
  activeOrderId.value = null
  activeProduct.value = null
}

const submitReview = () => {
  if (rating.value < 1) {
    formError.value = t('orders.errorStars')
    return
  }
  if (!comment.value.trim()) {
    formError.value = t('orders.errorComment')
    return
  }

  ordersStore.addReview(activeProduct.value.id, {
    orderId: activeOrderId.value,
    reviewerName: reviewerName.value,
    rating: rating.value,
    comment: comment.value,
    productTitle: activeProduct.value.title,
    productThumbnail: activeProduct.value.thumbnail,
  })

  closeReviewModal()
}

const formatDate = (dateStr) => formatLocalizedDate(dateStr, locale.value, true)
</script>

<template>
  <main class="orders_page">
    <div class="container">
      <nav class="breadcrumb">
        <RouterLink to="/" class="bc_link">{{ t('nav.home') }}</RouterLink>
        <span class="bc_sep">›</span>
        <span class="bc_current">{{ t('orders.title') }}</span>
      </nav>

      <!-- Bo'sh holat -->
      <div v-if="ordersStore.orders.length === 0" class="empty_state">
        <div class="empty_icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </div>
        <h2 class="empty_title">{{ t('orders.emptyTitle') }}</h2>
        <p class="empty_text">{{ t('orders.emptyText') }}</p>
        <RouterLink to="/" class="empty_btn">{{ t('orders.startShopping') }}</RouterLink>
      </div>

      <!-- Buyurtmalar ro'yxati -->
      <template v-else>
        <div class="page_header">
          <h1 class="page_title">{{ t('orders.title') }}</h1>
          <span class="page_count">{{ t('orders.count', { count: ordersStore.orders.length }) }}</span>
        </div>

        <div class="orders_list">
          <section
            v-for="order in ordersStore.orders"
            :key="order.orderId"
            class="order_card"
          >
            <div class="order_header">
              <div class="order_meta">
                <h2 class="order_number">{{ t('orders.orderNumber', { id: order.orderId }) }}</h2>
                <span class="order_date">{{ formatDate(order.date) }}</span>
              </div>

              <div class="order_right">
                <span class="order_status">{{ t('orders.statusDelivered') }}</span>
                <b class="order_total">${{ order.total }}</b>
              </div>
            </div>

            <div class="order_items">
              <article
                v-for="item in order.items"
                :key="`${order.orderId}-${item.id}`"
                class="order_item"
              >
                <RouterLink :to="`/product/${item.id}`" class="item_img_box">
                  <img :src="item.thumbnail" :alt="item.title" />
                </RouterLink>

                <div class="item_details">
                  <RouterLink :to="`/product/${item.id}`" class="item_title">
                    {{ item.title }}
                  </RouterLink>
                  <div class="item_sub">
                    <span>{{ t('orders.qtyLabel') }} <b>{{ t('orders.pcs', { count: item.quantity }) }}</b></span>
                    <span>{{ t('orders.priceLabel') }} <b>${{ (item.price * item.quantity).toFixed(2) }}</b></span>
                  </div>

                  <div
                    v-if="ordersStore.getOrderItemReview(order.orderId, item.id)"
                    class="written_review"
                  >
                    <div class="written_review_top">
                      <span class="stars small">
                        <span
                          v-for="n in 5"
                          :key="n"
                          class="star"
                          :class="{
                            filled: n <= ordersStore.getOrderItemReview(order.orderId, item.id).rating,
                          }"
                        >
                          ★
                        </span>
                      </span>
                      <span class="review_done_badge">{{ t('orders.reviewAdded') }}</span>
                    </div>
                    <p class="written_review_text">
                      {{ ordersStore.getOrderItemReview(order.orderId, item.id).comment }}
                    </p>
                  </div>
                </div>

                <div class="item_action">
                  <button
                    v-if="!ordersStore.getOrderItemReview(order.orderId, item.id)"
                    type="button"
                    class="review_btn"
                    @click="openReviewModal(order.orderId, item)"
                  >
                    {{ t('orders.leaveReview') }}
                  </button>
                  <RouterLink
                    v-else
                    :to="`/product/${item.id}#reviews`"
                    class="view_review_link"
                  >
                    {{ t('orders.viewOnProduct') }} ›
                  </RouterLink>
                </div>
              </article>
            </div>
          </section>
        </div>
      </template>
    </div>

    <!-- ===== SHARH YOZISH MODALI ===== -->
    <Transition name="fade">
      <div
        v-if="isModalOpen && activeProduct"
        class="modal_overlay"
        @click.self="closeReviewModal"
      >
        <div class="modal_card">
          <div class="modal_header">
            <h3 class="modal_title">{{ t('orders.modalTitle') }}</h3>
            <button
              type="button"
              class="modal_close"
              :aria-label="t('category.close')"
              @click="closeReviewModal"
            >
              ×
            </button>
          </div>

          <div class="modal_product">
            <img :src="activeProduct.thumbnail" :alt="activeProduct.title" />
            <span>{{ activeProduct.title }}</span>
          </div>

          <div class="form_group">
            <label class="form_label">{{ t('orders.ratingLabel') }}</label>
            <div class="star_picker" @mouseleave="hoverRating = 0">
              <button
                v-for="n in 5"
                :key="n"
                type="button"
                class="star_btn"
                :class="{ active: n <= (hoverRating || rating) }"
                @mouseenter="hoverRating = n"
                @click="rating = n"
              >
                ★
              </button>
              <span class="rating_text">{{ rating }} / 5</span>
            </div>
          </div>

          <div class="form_group">
            <label class="form_label" for="reviewerName">{{ t('orders.nameLabel') }}</label>
            <input
              id="reviewerName"
              v-model="reviewerName"
              type="text"
              class="form_input"
              :placeholder="t('orders.namePlaceholder')"
            />
          </div>

          <div class="form_group">
            <label class="form_label" for="reviewComment">{{ t('orders.commentLabel') }}</label>
            <textarea
              id="reviewComment"
              v-model="comment"
              rows="4"
              class="form_textarea"
              :placeholder="t('orders.commentPlaceholder')"
            ></textarea>
          </div>

          <p v-if="formError" class="form_error">{{ formError }}</p>

          <div class="modal_actions">
            <button type="button" class="cancel_btn" @click="closeReviewModal">
              {{ t('orders.cancel') }}
            </button>
            <button type="button" class="submit_btn" @click="submitReview">
              {{ t('orders.submit') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </main>
</template>

<style scoped>
.orders_page {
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

.page_header {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.page_title {
  font-size: 26px;
  font-weight: 700;
  color: var(--main-black);
}

.page_count {
  font-size: 14px;
  color: var(--main-gray);
}

.orders_list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.order_card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  overflow: hidden;
}

.order_header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #f0f2f5;
}

.order_meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.order_number {
  font-size: 17px;
  font-weight: 700;
  color: var(--main-black);
}

.order_date {
  font-size: 12.5px;
  color: var(--main-gray);
}

.order_right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order_status {
  font-size: 12.5px;
  font-weight: 600;
  color: #15803d;
  background: #dcfce7;
  padding: 4px 10px;
  border-radius: 20px;
}

.order_total {
  font-size: 18px;
  font-weight: 700;
  color: var(--main-black);
}

.order_items {
  display: flex;
  flex-direction: column;
}

.order_item {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 18px 20px;
  border-bottom: 1px solid #f0f2f5;
}

.order_item:last-child {
  border-bottom: none;
}

.item_img_box {
  width: 76px;
  height: 88px;
  border-radius: 10px;
  background: #f2f4f7;
  padding: 6px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item_img_box img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.item_details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item_title {
  font-size: 15px;
  font-weight: 600;
  color: var(--main-black);
}

.item_title:hover {
  color: var(--main-color);
}

.item_sub {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 13px;
  color: var(--main-gray);
}

.item_sub b {
  color: var(--main-black);
}

.written_review {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f5f7ff;
  border: 1px solid #e0e7ff;
}

.written_review_top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 4px;
}

.review_done_badge {
  font-size: 12px;
  font-weight: 600;
  color: #16a34a;
}

.written_review_text {
  font-size: 13.5px;
  color: #374151;
  line-height: 1.45;
  word-break: break-word;
}

.stars {
  display: inline-flex;
  gap: 2px;
}

.stars.small {
  font-size: 14px;
}

.star {
  color: #d1d5db;
}

.star.filled {
  color: #f59e0b;
}

.item_action {
  flex-shrink: 0;
  align-self: center;
}

.review_btn {
  padding: 9px 16px;
  border: none;
  border-radius: 9px;
  background: var(--main-blue);
  color: var(--main-color);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.review_btn:hover {
  opacity: 0.85;
}

.view_review_link {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--main-color);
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
  max-width: 390px;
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
}

/* ===== Modal ===== */
.modal_overlay {
  position: fixed;
  inset: 0;
  z-index: 500;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.modal_card {
  width: 100%;
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.18);
}

.modal_header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.modal_title {
  font-size: 17px;
  font-weight: 700;
  color: var(--main-black);
}

.modal_close {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: #f2f4f7;
  font-size: 20px;
  color: var(--main-black);
  cursor: pointer;
  flex-shrink: 0;
}

.modal_product {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: #f9fafb;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--main-black);
}

.modal_product img {
  width: 44px;
  height: 44px;
  object-fit: contain;
  border-radius: 6px;
  background: #ffffff;
  padding: 2px;
  flex-shrink: 0;
}

.form_group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form_label {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--main-black);
}

.star_picker {
  display: flex;
  align-items: center;
  gap: 6px;
}

.star_btn {
  border: none;
  background: transparent;
  font-size: 30px;
  line-height: 1;
  color: #d1d5db;
  cursor: pointer;
  padding: 0;
  transition: transform 0.1s ease, color 0.1s ease;
}

.star_btn.active {
  color: #f59e0b;
}

.star_btn:hover {
  transform: scale(1.12);
}

.rating_text {
  margin-left: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--main-gray);
}

.form_input,
.form_textarea {
  width: 100%;
  border: 1px solid #d0d5dd;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  outline: none;
  font-family: inherit;
  transition: border-color 0.2s;
}

.form_input:focus,
.form_textarea:focus {
  border-color: var(--main-color);
}

.form_textarea {
  resize: vertical;
}

.form_error {
  font-size: 13px;
  color: #ff1a75;
}

.modal_actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

.cancel_btn {
  height: 42px;
  padding: 0 18px;
  border: 1px solid #d0d5dd;
  border-radius: 10px;
  background: #ffffff;
  color: var(--main-black);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.submit_btn {
  height: 42px;
  padding: 0 20px;
  border: none;
  border-radius: 10px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .order_header {
    padding: 14px 16px;
  }

  .order_item {
    flex-direction: column;
    padding: 14px 16px;
    gap: 12px;
  }

  .item_action {
    align-self: stretch;
  }

  .review_btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .orders_page {
    padding: 14px 0 32px;
  }

  .page_title {
    font-size: 20px;
  }

  .order_number {
    font-size: 15px;
  }

  .order_total {
    font-size: 16px;
  }

  .modal_card {
    padding: 16px;
  }

  .modal_actions {
    flex-direction: column-reverse;
  }

  .cancel_btn,
  .submit_btn {
    width: 100%;
  }
}
</style>
