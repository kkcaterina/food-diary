import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.API_URL,
  timeout: 5000,
})

export async function getProducts() {
  const { data } = await api.get('/products')
  return data
}

export async function createProduct(product) {
  const { data } = await api.post('/products', product)
  return data
}

export async function patchProduct(id, product) {
  const { data } = await api.patch(`/products/${id}`, product)
  return data
}

export async function deleteProduct(id) {
  await api.delete(`/products/${id}`)
}

export function errorMessage(error) {
  if (error.response) return `Ошибка сервера: HTTP ${error.response.status}`
  return 'Не удалось связаться с сервером. Проверьте API.'
}