import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useOrdersStore } from './orders'

const STORAGE_KEY = 'market_basket'

export const useBasketStore = defineStore('basket', () => {
  // Store ichida chaqirilishi shart
  const ordersStore = useOrdersStore()
  const getMaxStock = (product) => ordersStore.getAvailableStock(product)

  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  }

  const items = ref(loadFromStorage())

  // Har qanday o'zgarishda localStorage ga avtomatik saqlash
  watch(
    items,
    (newItems) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems))
    },
    { deep: true }
  )

  const findItem = (id) => items.value.find((item) => item.id === id)

  const isInBasket = (id) => Boolean(findItem(id))

  const getQuantity = (id) => {
    const found = findItem(id)
    return found ? found.quantity : 0
  }

  // Savatchaga qo'shish (stock dan oshib ketmaydi)
  const addToBasket = (product) => {
    const maxStock = getMaxStock(product)
    if (maxStock <= 0) return

    const existing = findItem(product.id)
    if (existing) {
      if (existing.quantity < maxStock) {
        existing.quantity += 1
      }
      return
    }

    items.value.push({
      ...product,
      quantity: 1,
      selected: true,
    })
  }

  // Sonini oshirish (max stock da to'xtaydi)
  const increaseQty = (id) => {
    const existing = findItem(id)
    if (!existing) return

    const maxStock = getMaxStock(existing)
    if (existing.quantity < maxStock) {
      existing.quantity += 1
    }
  }

  // Sonini kamaytirish (1 dan pastga tushsa savatdan olib tashlanadi)
  const decreaseQty = (id) => {
    const existing = findItem(id)
    if (!existing) return

    if (existing.quantity > 1) {
      existing.quantity -= 1
    } else {
      removeItem(id)
    }
  }

  const removeItem = (id) => {
    items.value = items.value.filter((item) => item.id !== id)
  }

  const removeSelected = () => {
    items.value = items.value.filter((item) => !item.selected)
  }

  const clearBasket = () => {
    items.value = []
  }

  // Checkbox (tanlash) funksiyalari
  const toggleSelect = (id) => {
    const existing = findItem(id)
    if (existing) {
      existing.selected = !existing.selected
    }
  }

  const allSelected = computed(() => {
    return items.value.length > 0 && items.value.every((item) => item.selected)
  })

  const toggleSelectAll = () => {
    const nextState = !allSelected.value
    items.value.forEach((item) => {
      item.selected = nextState
    })
  }

  // Umumiy hisob-kitoblar
  const totalTypes = computed(() => items.value.length)

  const selectedItems = computed(() => items.value.filter((item) => item.selected))

  const selectedCount = computed(() => {
    return selectedItems.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const getOldUnitPrice = (item) => {
    const discount = item.discountPercentage || 0
    if (discount <= 0) return item.price
    return item.price / (1 - discount / 100)
  }

  const selectedTotal = computed(() => {
    const total = selectedItems.value.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
    return Number(total.toFixed(2))
  })

  const selectedOldTotal = computed(() => {
    const total = selectedItems.value.reduce(
      (sum, item) => sum + getOldUnitPrice(item) * item.quantity,
      0
    )
    return Number(total.toFixed(2))
  })

  const selectedDiscount = computed(() => {
    const diff = selectedOldTotal.value - selectedTotal.value
    return diff > 0 ? Number(diff.toFixed(2)) : 0
  })

  // Sonni input orqali to'g'ridan-to'g'ri o'zgartirish (1..maxStock oralig'ida)
  const setQuantity = (id, value) => {
    const existing = findItem(id)
    if (!existing) return

    const maxStock = getMaxStock(existing)
    if (maxStock <= 0) {
      removeItem(id)
      return
    }

    const num = Number(value)
    if (Number.isNaN(num) || num < 1) {
      existing.quantity = 1
    } else if (num > maxStock) {
      existing.quantity = maxStock
    } else {
      existing.quantity = Math.floor(num)
    }
  }

  return {
    items,
    totalTypes,
    allSelected,
    selectedItems,
    selectedCount,
    selectedTotal,
    selectedOldTotal,
    selectedDiscount,
    isInBasket,
    getQuantity,
    getOldUnitPrice,
    addToBasket,
    increaseQty,
    decreaseQty,
    setQuantity,
    removeItem,
    removeSelected,
    clearBasket,
    toggleSelect,
    toggleSelectAll,
  }
})