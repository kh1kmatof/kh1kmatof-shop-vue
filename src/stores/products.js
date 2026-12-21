import { defineStore } from 'pinia'
import { ref } from 'vue'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://dummyjson.com').replace(/\/+$/, '')

export const useProductsStore = defineStore('products', () => {
  const products = ref([])
  const categories = ref([])
  const categoryProducts = ref([])
  const searchResults = ref([])
  const currentProduct = ref(null)

  const loading = ref(false)
  const searchLoading = ref(false)
  const productLoading = ref(false)
  const error = ref(null)

  const fetchProducts = async () => {
    if (products.value.length > 0) return

    loading.value = true
    error.value = null

    try {
      const res = await fetch(`${API_BASE}/products?limit=100`)
      if (!res.ok) throw new Error('errors.loadProducts')
      const data = await res.json()
      products.value = data.products
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const fetchCategories = async () => {
    if (categories.value.length > 0) return

    try {
      const res = await fetch(`${API_BASE}/products/categories`)
      if (!res.ok) throw new Error('errors.loadCategories')
      const data = await res.json()
      categories.value = data
    } catch (err) {
      console.error(err)
    }
  }

  const fetchProductsByCategory = async (slug) => {
    loading.value = true
    error.value = null

    try {
      const res = await fetch(`${API_BASE}/products/category/${encodeURIComponent(slug)}`)
      if (!res.ok) throw new Error('errors.loadCategoryProducts')
      const data = await res.json()
      categoryProducts.value = data.products
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const fetchProductById = async (id) => {
    productLoading.value = true
    error.value = null
    currentProduct.value = null

    try {
      const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`)
      if (!res.ok) throw new Error('errors.productNotFound')
      currentProduct.value = await res.json()
    } catch (err) {
      error.value = err.message
    } finally {
      productLoading.value = false
    }
  }

  const searchProducts = async (query) => {
    const trimmed = query.trim()
    if (!trimmed) {
      searchResults.value = []
      return
    }

    searchLoading.value = true
    try {
      const res = await fetch(
        `${API_BASE}/products/search?q=${encodeURIComponent(trimmed)}&limit=8`
      )
      if (!res.ok) throw new Error('errors.searchError')
      const data = await res.json()
      searchResults.value = data.products
    } catch (err) {
      console.error(err)
      searchResults.value = []
    } finally {
      searchLoading.value = false
    }
  }

  return {
    products,
    categories,
    categoryProducts,
    searchResults,
    currentProduct,
    loading,
    searchLoading,
    productLoading,
    error,
    fetchProducts,
    fetchCategories,
    fetchProductsByCategory,
    fetchProductById,
    searchProducts,
  }
})
