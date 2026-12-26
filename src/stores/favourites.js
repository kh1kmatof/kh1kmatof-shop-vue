import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'vue_market_favourites'

export const useFavouritesStore = defineStore('favourites', () => {
  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return []
      const parsed = JSON.parse(saved)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  const items = ref(loadFromStorage())

  watch(
    items,
    (newItems) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems))
    },
    { deep: true }
  )

  const count = computed(() => items.value.length)

  const isFavourite = (id) => {
    return items.value.some((item) => item.id === id)
  }

  const toggleFavourite = (product) => {
    const exists = isFavourite(product.id)
    if (exists) {
      items.value = items.value.filter((item) => item.id !== product.id)
    } else {
      items.value.push(product)
    }
  }

  const removeFavourite = (id) => {
    items.value = items.value.filter((item) => item.id !== id)
  }

  const clearFavourites = () => {
    items.value = []
  }

  return {
    items,
    count,
    isFavourite,
    toggleFavourite,
    removeFavourite,
    clearFavourites,
  }
})