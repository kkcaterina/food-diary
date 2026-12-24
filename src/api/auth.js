import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.API_URL,
  timeout: 5000,
})

export async function findUser(username, password) {
  const { data } = await api.get('/users', { params: { username, password } })
  return data[0] ?? null
}

export function authErrorMessage(error) {
  if (error?.message === 'Неверный логин или пароль') return 'Неверный логин или пароль'
  if (error?.response) return `Ошибка сервера: HTTP ${error.response.status}`
  return 'Не удалось связаться с сервером. Проверьте API.'
}