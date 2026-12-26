import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const ORDERS_KEY = 'vue_market_orders'
const REVIEWS_KEY = 'vue_market_custom_reviews'

export const useOrdersStore = defineStore('orders', () => {
  const loadArray = (key) => {
    try {
      const saved = localStorage.getItem(key)
      if (!saved) return []
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  const loadObject = (key) => {
    try {
      const saved = localStorage.getItem(key)
      if (!saved) return {}
      const parsed = JSON.parse(saved)
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch {
      return {}
    }
  }

  const orders = ref(loadArray(ORDERS_KEY))
  const customReviews = ref(loadObject(REVIEWS_KEY))

  watch(
    orders,
    (val) => {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(val))
    },
    { deep: true }
  )

  watch(
    customReviews,
    (val) => {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(val))
    },
    { deep: true }
  )

  const addOrder = ({ items, total, oldTotal, discount }) => {
    const newOrder = {
      orderId: orders.value.length + 1,
      date: new Date().toISOString(),
      status: 'delivered',
      total,
      oldTotal,
      discount,
      items: items.map((item) => ({ ...item })),
    }

    orders.value.unshift(newOrder)
    return newOrder
  }

  const addReview = (productId, { orderId, reviewerName, rating, comment, productTitle, productThumbnail }) => {
    const key = String(productId)
    if (!Array.isArray(customReviews.value[key])) {
      customReviews.value[key] = []
    }

    const review = {
      id: Date.now(),
      productId: Number(productId),
      orderId: orderId || null,
      reviewerName: reviewerName?.trim() || 'kh1kmatof',
      rating,
      comment: comment.trim(),
      productTitle: productTitle || '',
      productThumbnail: productThumbnail || '',
      date: new Date().toISOString(),
      isUserReview: true,
    }

    customReviews.value[key].unshift(review)
    return review
  }

  const getReviewsByProduct = (productId) => {
    const list = customReviews.value[String(productId)]
    return Array.isArray(list) ? list : []
  }

  const getOrderItemReview = (orderId, productId) => {
    const list = getReviewsByProduct(productId)
    return list.find((r) => r.orderId === orderId) || null
  }

  const allUserReviews = computed(() => {
    const list = []
    for (const [productId, reviews] of Object.entries(customReviews.value)) {
      if (!Array.isArray(reviews)) continue
      for (const r of reviews) {
        let title = r.productTitle
        let thumbnail = r.productThumbnail
        if (!title || !thumbnail) {
          for (const order of orders.value) {
            const found = order.items?.find((i) => String(i.id) === String(productId))
            if (found) {
              title = title || found.title
              thumbnail = thumbnail || found.thumbnail
              break
            }
          }
        }
        list.push({
          ...r,
          productId: Number(productId),
          productTitle: title || `#${productId}`,
          productThumbnail: thumbnail || '',
        })
      }
    }
    return list.sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const getPurchasedCount = (productId) => {
    return orders.value.reduce((total, order) => {
      const found = order.items?.find((item) => item.id === productId)
      return total + (found ? Number(found.quantity) : 0)
    }, 0)
  }

  const getAvailableStock = (product) => {
    if (!product) return 0
    const initialStock = Number(product.stock) || 0
    const bought = getPurchasedCount(product.id)
    return Math.max(0, initialStock - bought)
  }

  const clearAll = () => {
    orders.value = []
    customReviews.value = {}
  }

  return {
    orders,
    customReviews,
    allUserReviews,
    addOrder,
    addReview,
    getReviewsByProduct,
    getOrderItemReview,
    getPurchasedCount,
    getAvailableStock,
    clearAll,
  }
})