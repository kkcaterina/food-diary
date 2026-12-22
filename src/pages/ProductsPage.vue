<script setup>
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useProductsStore } from '../stores/products'
import { LOW_CALORIE_LIMIT, HIGH_PROTEIN_LIMIT } from '../constants'
import ProductDialog from '../components/ProductDialog.vue'

const $q = useQuasar()
const router = useRouter()
const store = useProductsStore()
const { products, averageCalories, loading, saving, busy, loaded } = storeToRefs(store)

const columns = [
  { name: 'name', label: 'Название', field: 'name', align: 'left', sortable: true },
  { name: 'category', label: 'Категория', field: 'category', align: 'left', sortable: true },
  { name: 'calories', label: 'Ккал', field: 'calories', align: 'center', sortable: true },
  { name: 'protein', label: 'Белки', field: 'protein', align: 'center', sortable: true },
  { name: 'fat', label: 'Жиры', field: 'fat', align: 'center', sortable: true },
  { name: 'carbs', label: 'Углеводы', field: 'carbs', align: 'center', sortable: true },
  {
    name: 'status', label: 'Статус', field: 'status', align: 'center',
  },
  { name: 'actions', label: 'Действия', field: 'actions' },
]

const filter = ref('')
const selected = ref([])
const pagination = ref({ sortBy: 'name', descending: false, page: 1, rowsPerPage: 10 })
const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

async function onSave(data) {
  const ok = editing.value
    ? await store.updateProduct(editing.value.id, data)
    : await store.addProduct(data)
  if (!ok) {
    $q.notify({ type: 'negative', message: store.error || 'Повторите позже' })
    return
  }
  selected.value = []
  dialogOpen.value = false
  $q.notify({ type: 'positive', message: 'Данные сохранены' })
}

function confirmDelete(row) { confirmIds([row.id]) }

function confirmDeleteSelected() { confirmIds(selected.value.map(p => p.id)) }

function confirmIds(ids) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить продуктов: ${ids.length}?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(async () => {
    const ok = await store.removeProducts(ids)
    selected.value = []
    $q.notify({
      type: ok ? 'positive' : 'negative',
      message: ok ? 'Удалено' : store.error || 'Повторите позже',
    })
  })
}

function goRandom() {
  if (!products.value.length) {
    $q.notify({ type: 'info', message: 'Нет продуктов' })
    return
  }
  const random = products.value[Math.floor(Math.random() * products.value.length)]
  router.push({ name: 'product', params: { id: random.id } })
}

function statusLabel(s) {
  return { active: 'В рационе', excluded: 'Исключён', archived: 'Архив' }[s] || '—'
}

function statusColor(s) {
  return { active: 'positive', excluded: 'orange', archived: 'blue-grey' }[s] || 'grey'
}

function calorieColor(c) {
  if (c <= LOW_CALORIE_LIMIT) return 'positive'
  if (c >= 500) return 'negative'
  return 'primary'
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <h4 class="q-mt-none">Продукты</h4>
      <q-space />
      <q-badge color="primary">Средняя калорийность: {{ averageCalories }}</q-badge>
    </div>
    <template v-if="$q.screen.xs">
      <div class="row q-gutter-sm q-mb-sm">
        <q-btn flat icon="refresh" aria-label="Обновить" :disable="busy"
          @click="selected = []; store.loadProducts()" />
        <q-btn v-if="selected.length" flat color="negative" icon="delete"
          :label="`Удалить (${selected.length})`" :disable="busy || !loaded"
          @click="confirmDeleteSelected" />
        <q-space />
        <q-btn color="primary" icon="add" label="Добавить"
          :disable="busy || !loaded" @click="openAdd" />
      </div>
      <q-list bordered separator class="rounded-borders">
        <q-item v-for="p in products" :key="p.id" clickable v-ripple
          :to="{ name: 'product', params: { id: p.id } }">
          <q-item-section>
            <q-item-label>{{ p.name }}</q-item-label>
            <q-item-label caption>
              {{ p.category }} · {{ statusLabel(p.status) }}
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-badge :color="calorieColor(p.calories)" :label="`${p.calories} ккал`" />
          </q-item-section>
          <q-item-section side>
            <q-btn flat round dense icon="edit" color="primary"
              aria-label="Редактировать" :disable="busy || !loaded"
              @click.stop.prevent="openEdit(p)" />
            <q-btn flat round dense icon="delete" color="negative"
              aria-label="Удалить" :disable="busy || !loaded"
              @click.stop.prevent="confirmDelete(p)" />
          </q-item-section>
        </q-item>
        <q-item v-if="!products.length">
          <q-item-section class="text-grey">
            {{ loaded ? 'Продуктов нет' : 'Данные не загружены' }}
          </q-item-section>
        </q-item>
      </q-list>
    </template>
    <q-table v-else title="Список всех продуктов" :rows="products" :columns="columns"
      row-key="id" :filter="filter" v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]" selection="multiple"
      v-model:selected="selected" :loading="loading" flat bordered
      :no-data-label="loaded ? 'Продуктов нет' : 'Данные не загружены'">
      <template #top-right>
        <q-btn flat icon="refresh" aria-label="Обновить" :disable="busy"
          @click="selected = []; store.loadProducts()" />
        <q-btn flat icon="casino" aria-label="Случайный продукт" :disable="busy || !loaded"
          @click="goRandom" />
        <q-btn v-if="selected.length" flat color="negative" icon="delete"
          :label="`Удалить (${selected.length})`" :disable="busy || !loaded"
          @click="confirmDeleteSelected" />
        <q-input v-model="filter" dense outlined debounce="300"
          placeholder="Поиск" class="q-mr-sm" />
        <q-btn color="primary" icon="add" label="Добавить"
          :disable="busy || !loaded" @click="openAdd" />
      </template>
      <template #body-cell-calories="props">
        <q-td :props="props">
          <q-badge :label="`${props.row.calories} ккал`"
            :color="calorieColor(props.row.calories)" text-color="white" />
        </q-td>
      </template>
      <template #body-cell-protein="props">
        <q-td :props="props">
          <q-badge v-if="props.row.protein >= HIGH_PROTEIN_LIMIT"
            color="positive" text-color="white">
            {{ props.row.protein }} г
          </q-badge>
          <span v-else>{{ props.row.protein }} г</span>
        </q-td>
      </template>
      <template #body-cell-status="props">
        <q-td :props="props">
          <q-badge :color="statusColor(props.row.status)" text-color="white">
            {{ statusLabel(props.row.status) }}
          </q-badge>
        </q-td>
      </template>
      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn flat round dense icon="visibility" aria-label="Подробнее"
            :to="{ name: 'product', params: { id: props.row.id } }" />
          <q-btn flat round dense icon="edit" color="primary"
            aria-label="Редактировать" :disable="busy || !loaded"
            @click="openEdit(props.row)" />
          <q-btn flat round dense icon="delete" color="negative"
            aria-label="Удалить" :disable="busy || !loaded"
            @click="confirmDelete(props.row)" />
        </q-td>
      </template>
    </q-table>
    <ProductDialog v-model="dialogOpen" :product="editing"
      :saving="saving" @save="onSave" />
  </q-page>
</template>