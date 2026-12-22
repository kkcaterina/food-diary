import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useLocalStorage } from '../composables/useLocalStorage'
import { findUser, authErrorMessage } from '../api/auth'

export const useAuthStore = defineStore('auth', () => {
  const stored = useLocalStorage('auth-user', null)

  const user = computed({
    get: () => {
      const v = stored.value
      return v && typeof v === 'object' && v.id ? v : null
    },
    set: (v) => { stored.value = v },
  })

  const isAuthenticated = computed(() => user.value !== null)

  async function login(username, password) {
    let found
    try {
      found = await findUser(username, password)
    } catch (e) {
      throw new Error(authErrorMessage(e))
    }
    if (!found) throw new Error('Неверный логин или пароль')
    user.value = {
      id: found.id,
      username: found.username,
      name: found.name || found.username,
    }
  }

  function logout() {
    user.value = null
  }

  return { user, isAuthenticated, login, logout }
})