<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductsStore } from '../stores/products'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const leftDrawerOpen = ref(false)
const store = useProductsStore()
const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()

onMounted(() => store.loadProducts())

const links = [
  { label: 'Главная', icon: 'home', to: '/', exact: true },
  { label: 'Продукты', icon: 'restaurant', to: '/products' },
  { label: 'Высокобелковые', icon: 'fitness_center', to: '/high-protein' },
  { label: 'Низкокалорийные', icon: 'local_fire_department', to: '/low-calorie' },
  { label: 'О приложении', icon: 'info', to: '/about' },
]

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat round icon="menu" @click="leftDrawerOpen = !leftDrawerOpen" />
        <q-toolbar-title>Дневник питания</q-toolbar-title>
        <q-btn flat round icon="brightness_6">
          <q-menu>
            <q-list style="min-width: 160px">
              <q-item clickable v-close-popup @click="ui.setThemeMode('light')">
                <q-item-section avatar><q-icon name="light_mode" /></q-item-section>
                <q-item-section>Светлая</q-item-section>
                <q-item-section side v-if="ui.themeMode === 'light'">
                  <q-icon name="check" color="primary" />
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="ui.setThemeMode('dark')">
                <q-item-section avatar><q-icon name="dark_mode" /></q-item-section>
                <q-item-section>Тёмная</q-item-section>
                <q-item-section side v-if="ui.themeMode === 'dark'">
                  <q-icon name="check" color="primary" />
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="ui.setThemeMode('auto')">
                <q-item-section avatar><q-icon name="brightness_auto" /></q-item-section>
                <q-item-section>Системная</q-item-section>
                <q-item-section side v-if="ui.themeMode === 'auto'">
                  <q-icon name="check" color="primary" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
        <q-btn v-if="auth.isAuthenticated" flat no-caps icon="person" :label="auth.user.name || auth.user.username">
          <q-menu>
            <q-list style="min-width: 180px">
              <q-item>
                <q-item-section>
                  <q-item-label>{{ auth.user.name }}</q-item-label>
                  <q-item-label caption>{{ auth.user.username }}</q-item-label>
                </q-item-section>
              </q-item>
              <q-separator />
              <q-item clickable v-close-popup @click="onLogout">
                <q-item-section avatar><q-icon name="logout" /></q-item-section>
                <q-item-section>Выйти</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>
    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item v-for="link in links" :key="link.label" clickable v-ripple :to="link.to" :exact="link.exact"
          active-class="text-primary">
          <q-item-section avatar><q-icon :name="link.icon" /></q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>
    <q-page-container>
      <q-banner v-if="store.error" class="bg-red-10 text-white">
        {{ store.error }}
        <template #action>
          <q-btn flat label="Обновить данные" :disable="store.busy" @click="store.loadProducts()" />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>