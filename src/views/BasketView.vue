<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBasketStore } from '../stores/basket'
import { useFavouritesStore } from '../stores/favourites'
import { useOrdersStore } from '../stores/orders'

const { t } = useI18n()
const ordersStore = useOrdersStore()
const basketStore = useBasketStore()
const favStore = useFavouritesStore()

const orderSuccess = ref(false)

const getMaxStock = (item) => ordersStore.getAvailableStock(item)

const getItemOldTotal = (item) => {
  return (basketStore.getOldUnitPrice(item) * item.quantity).toFixed(2)
}

const getItemTotal = (item) => {
  return (item.price * item.quantity).toFixed(2)
}

const handleCheckout = () => {
  if (basketStore.selectedItems.length === 0) return

  ordersStore.addOrder({
    items: basketStore.selectedItems,
    total: basketStore.selectedTotal,
    oldTotal: basketStore.selectedOldTotal,
    discount: basketStore.selectedDiscount,
  })

  orderSuccess.value = true
  basketStore.removeSelected()

  setTimeout(() => {
    orderSuccess.value = false
  }, 5000)
}

const handleQtyInput = (item, e) => {
  const digitsOnly = e.target.value.replace(/\D/g, '')
  const maxStock = getMaxStock(item)

  if (maxStock <= 0) {
    basketStore.removeItem(item.id)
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
  basketStore.setQuantity(item.id, num)
}

const handleQtyBlur = (item, e) => {
  if (!e.target.value || Number(e.target.value) < 1) {
    basketStore.setQuantity(item.id, 1)
    e.target.value = '1'
  }
}
</script>

<template>
  <main class="basket_page" :class="{ has_mobile_bar: basketStore.items.length > 0 }">
    <div class="container">
      <!-- Buyurtma qabul qilingan xabari -->
      <div v-if="orderSuccess" class="order_success">
        <h2>{{ t('basket.orderSuccessTitle') }}</h2>
        <p>
          {{ t('basket.orderSuccessPrefix') }}
          <RouterLink to="/orders" class="success_link">
            {{ t('basket.orderSuccessLink') }}
          </RouterLink>
          {{ t('basket.orderSuccessSuffix') }}
        </p>
      </div>

      <!-- Bo'sh savatcha -->
      <div v-if="basketStore.items.length === 0" class="empty_state">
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
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </div>
        <h2 class="empty_title">{{ t('basket.emptyTitle') }}</h2>
        <p class="empty_text">{{ t('basket.emptyText') }}</p>
        <RouterLink to="/" class="empty_btn">{{ t('basket.backHome') }}</RouterLink>
      </div>

      <!-- To'la savatcha -->
      <template v-else>
        <h1 class="page_title">
          {{ t('basket.title') }} <span>{{ t('basket.itemsCount', { count: basketStore.totalTypes }) }}</span>
        </h1>

        <div class="basket_layout">
          <!-- Chap qism: Mahsulotlar ro'yxati -->
          <section class="basket_items_card">
            <div class="basket_toolbar">
              <label class="checkbox_label">
                <input
                  type="checkbox"
                  :checked="basketStore.allSelected"
                  @change="basketStore.toggleSelectAll()"
                />
                <span>
                  {{ basketStore.allSelected ? t('basket.deselectAll') : t('basket.selectAll') }}
                </span>
              </label>

              <button
                v-if="basketStore.selectedItems.length > 0"
                type="button"
                class="delete_selected_btn"
                @click="basketStore.removeSelected()"
              >
                {{ t('basket.deleteSelected') }}
              </button>
            </div>

            <div class="items_list">
              <article v-for="item in basketStore.items" :key="item.id" class="cart_item">
                <input
                  type="checkbox"
                  class="item_checkbox"
                  :checked="item.selected"
                  @change="basketStore.toggleSelect(item.id)"
                />

                <RouterLink :to="`/product/${item.id}`" class="item_img_box">
                  <img :src="item.thumbnail" :alt="item.title" />
                </RouterLink>

                <div class="item_info">
                  <div class="item_top_row">
                    <RouterLink :to="`/product/${item.id}`" class="item_title">
                      {{ item.title }}
                    </RouterLink>

                    <div class="item_actions">
                      <button
                        type="button"
                        class="icon_action_btn"
                        :class="{ fav_active: favStore.isFavourite(item.id) }"
                        :aria-label="t('nav.favourites')"
                        @click="favStore.toggleFavourite(item)"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          :fill="favStore.isFavourite(item.id) ? 'currentColor' : 'none'"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path
                            d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                          />
                        </svg>
                      </button>

                      <button
                        type="button"
                        class="remove_btn"
                        @click="basketStore.removeItem(item.id)"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          <line x1="10" x2="10" y1="11" y2="17" />
                          <line x1="14" x2="14" y1="11" y2="17" />
                        </svg>
                        <span>{{ t('basket.remove') }}</span>
                      </button>
                    </div>
                  </div>

                  <div class="item_meta">
                    <span v-if="item.brand">{{ t('basket.brand') }} <b>{{ item.brand }}</b></span>
                    <span class="meta_cap">{{ t('basket.category') }} <b>{{ item.category }}</b></span>
                  </div>

                  <div class="item_bottom_row">
                    <div class="qty_wrapper">
                      <div class="qty_stepper">
                        <button
                          type="button"
                          class="qty_btn"
                          :disabled="item.quantity <= 1"
                          @click="basketStore.decreaseQty(item.id)"
                        >
                          −
                        </button>

                        <input
                          type="text"
                          inputmode="numeric"
                          class="qty_input"
                          :value="item.quantity"
                          @input="handleQtyInput(item, $event)"
                          @blur="handleQtyBlur(item, $event)"
                        />

                        <button
                          type="button"
                          class="qty_btn"
                          :disabled="item.quantity >= getMaxStock(item)"
                          @click="basketStore.increaseQty(item.id)"
                        >
                          +
                        </button>
                      </div>

                      <span class="stock_hint">
                        {{
                          item.quantity >= getMaxStock(item)
                            ? t('basket.maxStock', { count: getMaxStock(item) })
                            : t('basket.inStock', { count: getMaxStock(item) })
                        }}
                      </span>
                    </div>

                    <div class="item_prices">
                      <b class="item_price">${{ getItemTotal(item) }}</b>
                      <span v-if="item.discountPercentage" class="item_old_price">
                        ${{ getItemOldTotal(item) }}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- O'ng qism: Buyurtma xulosasi (Sticky) -->
          <aside class="summary_column">
            <div class="free_delivery_pill">
              <span>{{ t('basket.freeDelivery') }}</span>
              <span>✓</span>
            </div>

            <div class="summary_card">
              <h2 class="summary_title">{{ t('basket.summaryTitle') }}</h2>

              <div class="summary_row">
                <span>{{ t('basket.productsCount', { count: basketStore.selectedCount }) }}</span>
                <span>${{ basketStore.selectedOldTotal }}</span>
              </div>

              <div v-if="basketStore.selectedDiscount > 0" class="summary_row discount">
                <span>{{ t('basket.discount') }}</span>
                <span>−${{ basketStore.selectedDiscount }}</span>
              </div>

              <div class="summary_divider"></div>

              <div class="summary_total_row">
                <span>{{ t('basket.total') }}</span>
                <b>${{ basketStore.selectedTotal }}</b>
              </div>

              <p v-if="basketStore.selectedDiscount > 0" class="savings_text">
                {{ t('basket.savings', { amount: basketStore.selectedDiscount }) }}
              </p>

              <button
                type="button"
                class="checkout_btn"
                :disabled="basketStore.selectedItems.length === 0"
                @click="handleCheckout"
              >
                {{ t('basket.checkout') }}
              </button>
            </div>
          </aside>
        </div>
      </template>
    </div>

    <!-- Mobile Sticky Checkout Bar (BottomNav ustida) -->
    <div v-if="basketStore.items.length > 0" class="mobile_checkout_bar">
      <div class="mcb_price_col">
        <b class="mcb_total">${{ basketStore.selectedTotal }}</b>
        <span class="mcb_sub">{{ t('basket.selectedPcs', { count: basketStore.selectedCount }) }}</span>
      </div>
      <button
        type="button"
        class="mcb_btn"
        :disabled="basketStore.selectedItems.length === 0"
        @click="handleCheckout"
      >
        <span>{{ t('basket.checkoutShort') }}</span>
        <small>{{ t('basket.selectedPcs', { count: basketStore.selectedCount }) }}</small>
      </button>
    </div>
  </main>
</template>

<style scoped>
.basket_page {
  padding: 24px 0 60px;
  background: var(--main-background);
  min-height: 75vh;
}

.page_title {
  font-size: 26px;
  font-weight: 700;
  color: var(--main-black);
  margin-bottom: 20px;
}

.page_title span {
  color: var(--main-gray);
  font-weight: 500;
}

.order_success {
  background: #dcfce7;
  color: #166534;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
}

.order_success h2 {
  font-size: 18px;
  margin-bottom: 4px;
}

.success_link {
  text-decoration: underline;
  font-weight: 600;
}

.basket_layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 20px;
  align-items: start;
}

.basket_items_card {
  background: #ffffff;
  border-radius: 14px;
  padding: 16px 20px;
  border: 1px solid #e5e7eb;
  min-width: 0;
}

.basket_toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f0f2f5;
}

.checkbox_label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--main-black);
  cursor: pointer;
}

.checkbox_label input,
.item_checkbox {
  width: 18px;
  height: 18px;
  accent-color: var(--main-color);
  cursor: pointer;
}

.delete_selected_btn {
  border: none;
  background: transparent;
  color: var(--main-gray);
  font-size: 13.5px;
  cursor: pointer;
  transition: color 0.15s;
}

.delete_selected_btn:hover {
  color: #ff1a75;
}

.items_list {
  display: flex;
  flex-direction: column;
}

.cart_item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px 0;
  border-bottom: 1px solid #f0f2f5;
}

.cart_item:last-child {
  border-bottom: none;
}

.item_checkbox {
  margin-top: 34px;
  flex-shrink: 0;
}

.item_img_box {
  width: 90px;
  height: 104px;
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

.item_info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item_top_row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
}

.item_title {
  font-size: 15px;
  font-weight: 500;
  color: var(--main-black);
  line-height: 1.35;
}

.item_title:hover {
  color: var(--main-color);
}

.item_actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.icon_action_btn {
  border: none;
  background: transparent;
  color: var(--main-gray);
  cursor: pointer;
  display: flex;
  align-items: center;
}

.icon_action_btn.fav_active {
  color: #ff2d55;
}

.remove_btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: none;
  background: transparent;
  color: var(--main-gray);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.15s;
}

.remove_btn:hover {
  color: #ff1a75;
}

.item_meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 13px;
  color: var(--main-gray);
}

.item_meta b {
  color: var(--main-black);
  font-weight: 500;
}

.meta_cap {
  text-transform: capitalize;
}

.item_bottom_row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 6px;
}

.qty_wrapper {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.qty_stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  height: 36px;
  overflow: hidden;
}

.qty_btn {
  width: 34px;
  height: 100%;
  border: none;
  background: transparent;
  font-size: 18px;
  color: var(--main-black);
  cursor: pointer;
  transition: background 0.15s;
}

.qty_btn:hover:not(:disabled) {
  background: #f2f4f7;
}

.qty_btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qty_input {
  width: 46px;
  height: 100%;
  border: none;
  outline: none;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--main-black);
  background: transparent;
}

.stock_hint {
  font-size: 12px;
  color: var(--main-gray);
}

.item_prices {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.item_price {
  font-size: 18px;
  font-weight: 700;
  color: var(--main-black);
}

.item_old_price {
  font-size: 13px;
  color: var(--main-gray);
  text-decoration: line-through;
}

/* ===== O'ng qism ===== */
.summary_column {
  position: sticky;
  top: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.free_delivery_pill {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 13.5px;
  font-weight: 500;
  color: #15803d;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.summary_card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.summary_title {
  font-size: 18px;
  font-weight: 700;
  color: var(--main-black);
  margin-bottom: 4px;
}

.summary_row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #374151;
}

.summary_row.discount {
  color: #16a34a;
  font-weight: 500;
}

.summary_divider {
  height: 1px;
  background: #f0f2f5;
  margin: 4px 0;
}

.summary_total_row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 15px;
  color: var(--main-black);
}

.summary_total_row b {
  font-size: 22px;
  font-weight: 700;
}

.savings_text {
  font-size: 13px;
  color: #16a34a;
  text-align: right;
  font-weight: 500;
}

.checkout_btn {
  margin-top: 6px;
  width: 100%;
  height: 46px;
  border: none;
  border-radius: 10px;
  background: var(--main-color);
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.checkout_btn:hover:not(:disabled) {
  opacity: 0.9;
}

.checkout_btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ===== Mobile Sticky Checkout Bar ===== */
.mobile_checkout_bar {
  display: none;
}

/* ===== Bo'sh holat ===== */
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
  max-width: 380px;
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

@media (max-width: 960px) {
  .basket_layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .summary_column {
    position: static;
  }
}

@media (max-width: 768px) {
  .basket_page {
    padding: 16px 0 36px;
  }

  .basket_page.has_mobile_bar {
    padding-bottom: 96px;
  }

  .page_title {
    font-size: 21px;
    margin-bottom: 14px;
  }

  .mobile_checkout_bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 62px;
    z-index: 380;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 16px;
    background: #ffffff;
    border-top: 1px solid #e5e7eb;
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.08);
  }

  .mcb_price_col {
    display: flex;
    flex-direction: column;
  }

  .mcb_total {
    font-size: 19px;
    font-weight: 700;
    color: var(--main-black);
  }

  .mcb_sub {
    font-size: 12px;
    color: var(--main-gray);
  }

  .mcb_btn {
    min-width: 165px;
    height: 44px;
    padding: 0 16px;
    border-radius: 10px;
    background: var(--main-color);
    color: #ffffff;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .mcb_btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .mcb_btn small {
    font-size: 11px;
    font-weight: 400;
    opacity: 0.85;
  }
}

@media (max-width: 600px) {
  .basket_items_card {
    padding: 14px;
  }

  .item_top_row {
    flex-direction: column;
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .mobile_checkout_bar {
    bottom: 58px;
    padding: 8px 12px;
  }

  .cart_item {
    gap: 10px;
    padding: 14px 0;
  }

  .item_checkbox {
    margin-top: 24px;
  }

  .item_img_box {
    width: 70px;
    height: 82px;
  }

  .item_title {
    font-size: 13.5px;
  }

  .item_meta {
    font-size: 12px;
    gap: 8px;
  }

  .item_price {
    font-size: 16px;
  }

  .qty_stepper {
    height: 32px;
  }

  .qty_btn {
    width: 30px;
    font-size: 16px;
  }

  .qty_input {
    width: 38px;
    font-size: 13px;
  }

  .remove_btn span {
    font-size: 12px;
  }

  .mcb_btn {
    min-width: 145px;
    height: 42px;
    font-size: 13px;
  }
}
</style>
