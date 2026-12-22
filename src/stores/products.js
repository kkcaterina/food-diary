import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { LOW_CALORIE_LIMIT, HIGH_PROTEIN_LIMIT } from '../constants'
import {
  getProducts, createProduct, patchProduct,
  deleteProduct, errorMessage,
} from '../services/productsApi'

export const useProductsStore = defineStore('products', () => {
  const products = ref([])
  const loading = ref(false)
  const saving = ref(false)
  const loaded = ref(false)
  const error = ref('')

  const total = computed(() => products.value.length)

  const averageCalories = computed(() => {
    if (!total.value) return 0
    const sum = products.value.reduce((acc, p) => acc + Number(p.calories || 0), 0)
    return Math.round(sum / total.value)
  })

  const highProteinCount = computed(() =>
    products.value.filter(p => p.protein >= HIGH_PROTEIN_LIMIT).length
  )

  const lowCalorieCount = computed(() =>
    products.value.filter(p => p.calories <= LOW_CALORIE_LIMIT).length
  )

  const bestProduct = computed(() => {
    if (!products.value.length) return null
    return products.value.reduce((best, p) =>
      p.protein > best.protein ? p : best
    )
  })

  const busy = computed(() => loading.value || saving.value)

  async function loadProducts() {
    if (busy.value) return false
    loading.value = true
    error.value = ''
    try {
      products.value = await getProducts()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function mutate(task) {
    if (busy.value || !loaded.value) return false
    saving.value = true
    error.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function addProduct(product) {
    return mutate(async () => {
      const created = await createProduct(product)
      products.value.push(created)
    })
  }

  function updateProduct(id, product) {
    return mutate(async () => {
      const updated = await patchProduct(id, product)
      products.value = products.value.map(p => p.id === id ? updated : p)
    })
  }

  function increaseCalories(id, delta = 10) {
    const product = products.value.find(p => p.id === id)
    if (!product || product.calories >= 1000) return Promise.resolve(false)
    const calories = Math.min(1000, Number(product.calories) + delta)
    return updateProduct(id, { calories })
  }

  function removeProduct(id) {
    return removeProducts([id])
  }

  function removeProducts(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteProduct(id)
        products.value = products.value.filter(p => p.id !== id)
      }
    })
  }

  return {
    products, loading, saving, loaded, error, busy,
    total, averageCalories, highProteinCount, lowCalorieCount, bestProduct,
    loadProducts, addProduct, updateProduct, increaseCalories,
    removeProduct, removeProducts,
  }
})