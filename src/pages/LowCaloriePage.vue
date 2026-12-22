<script setup>
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProductsStore } from '../stores/products'
import { LOW_CALORIE_LIMIT } from '../constants'
import SectionHeader from '../components/SectionHeader.vue'
import ProductCardList from '../components/ProductCardList.vue'

const store = useProductsStore()
const { products, loading, loaded } = storeToRefs(store)

onMounted(() => {
  if (!store.loaded && !store.loading) store.loadProducts()
})

const lowCalorie = computed(() =>
  products.value.filter(p => Number(p.calories) <= LOW_CALORIE_LIMIT)
)
</script>

<template>
  <q-page padding>
    <SectionHeader title="Низкокалорийные продукты"
      :description="`В этом разделе собраны только продукты с низкой калорийностью (до ${LOW_CALORIE_LIMIT} ккал на 100 г).`"
      icon="local_fire_department"/>
    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded" class="text-grey">
      Данные ещё не загружены.
    </div>
    <ProductCardList v-else :products="lowCalorie" empty-text="Низкокалорийных продуктов пока нет" />
  </q-page>
</template>