<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useProductsStore } from '../stores/products'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useProductsStore()

const productId = computed(() => Number(route.params.id))
const product = computed(() =>
  store.products.find(p => p.id === productId.value) || null
)

onMounted(() => {
  if (!store.loaded && !store.loading) store.loadProducts()
})

const TABS = ['info', 'note']
const tab = ref(TABS.includes(route.query.tab) ? route.query.tab : 'info')

watch(
  () => route.query.tab,
  (q) => {
    if (TABS.includes(q)) tab.value = q
    else if (!q) tab.value = 'info'
  }
)

watch(tab, (value) => {
  if (route.query.tab === value) return
  const query = { ...route.query }
  if (value === 'info') delete query.tab
  else query.tab = value
  router.replace({ query })
})

async function onIncrease() {
  if (!product.value) return
  const before = product.value.calories
  const ok = await store.increaseCalories(product.value.id)
  if (!ok) {
    if (product.value.calories >= 1000) {
      $q.notify({ type: 'warning', message: 'Калорийность уже максимальная (1000)' })
    } else {
      $q.notify({ type: 'negative', message: store.error || 'Повторите позже' })
    }
    return
  }
  $q.notify({ type: 'positive', message: `Калорийность: ${before} → ${product.value.calories}` })
}

function statusLabel(s) {
  return { active: 'В рационе', excluded: 'Исключён', archived: 'Архив' }[s] || '—'
}

function statusColor(s) {
  return { active: 'positive', excluded: 'orange', archived: 'blue-grey' }[s] || 'grey'
}
</script>

<template>
  <q-page padding>
    <q-btn flat icon="arrow_back" label="К списку всех продуктов" :to="{ name: 'products' }" class="q-mb-md" />
    <q-spinner v-if="store.loading || !store.loaded" :color="$q.dark.isActive ? 'white' : 'primary'" size="40px" />
    <q-card v-else-if="product" flat bordered>
      <q-card-section>
        <div class="row items-center q-mb-sm q-gutter-sm">
          <div class="text-h5 col">{{ product.name }}</div>
          <q-btn color="primary" icon="trending_up" label="+10 ккал" :loading="store.saving"
            :disable="store.saving || store.busy || product.calories >= 1000" @click="onIncrease" />
        </div>
        <q-tabs v-model="tab" align="justify" active-color="primary" indicator-color="primary" class="text-grey-7">
          <q-tab name="info" icon="info" label="Информация" />
          <q-tab name="note" icon="notes" label="Примечание" />
        </q-tabs>
        <q-separator />
        <q-tab-panels v-model="tab" animated>
          <q-tab-panel name="info" class="q-pa-md">
            <p>ID: {{ product.id }}</p>
            <p>Категория: {{ product.category }}</p>
            <p>
              КБЖУ:
              <q-badge color="orange" text-color="white">{{ product.calories }} ккал</q-badge>
              &nbsp;Б: <b>{{ product.protein }} г</b>
              &nbsp;Ж: <b>{{ product.fat }} г</b>
              &nbsp;У: <b>{{ product.carbs }} г</b>
            </p>
            <p>Дата добавления: {{ product.addedDate }}</p>
            <q-badge :color="statusColor(product.status)" text-color="white">
              {{ statusLabel(product.status) }}
            </q-badge>
            <div v-if="product.status === 'excluded'" class="text-caption text-negative q-mt-sm">
              Причина исключения: {{ product.excludeReason || '—' }}
            </div>
          </q-tab-panel>
          <q-tab-panel name="note" class="q-pa-md">
            <q-banner>
              <template #avatar>
                <q-icon name="info" color="primary" />
              </template>
              Данные о продукте носят информационный характер и не являются
              медицинской рекомендацией. Значения КБЖУ могут отличаться в зависимости
              от производителя, способа приготовления и порции продукта. Перед
              изменением рациона рекомендуется проконсультироваться со специалистом.
            </q-banner>
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>
    </q-card>
    <q-banner v-else class="bg-red-10 text-white">
      Продукт с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>