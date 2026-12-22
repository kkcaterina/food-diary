import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { useLocalStorage } from '../composables/useLocalStorage'
import { Dark } from 'quasar'

export const useUiStore = defineStore('ui', () => {
  const themeMode = useLocalStorage('theme-mode', 'auto')

  function applyTheme() {
    const mode = themeMode.value
    if (mode === 'dark') Dark.set(true)
    else if (mode === 'light') Dark.set(false)
    else Dark.set('auto')
  }

  function setThemeMode(mode) {
    if (!['auto', 'light', 'dark'].includes(mode)) return
    themeMode.value = mode
    applyTheme()
  }

  watch(themeMode, () => applyTheme())

  return { themeMode, applyTheme, setThemeMode }
})