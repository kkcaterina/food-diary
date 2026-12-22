<script setup>
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useProductsStore } from '../stores/products'
import { HIGH_PROTEIN_LIMIT } from '../constants'
import SectionHeader from '../components/SectionHeader.vue'
import ProductCardList from '../components/ProductCardList.vue'

const store = useProductsStore()
const { products, loading, loaded } = storeToRefs(store)

onMounted(() => {
  if (!store.loaded && !store.loading) store.loadProducts()
})

const highProtein = computed(() =>
  products.value.filter(p => Number(p.protein) >= HIGH_PROTEIN_LIMIT)
)
</script>

<template>
  <q-page padding>
    <SectionHeader title="Высокобелковые продукты"
      :description="`В этом разделе собраны только продукты с высоким содержанием белка (от ${HIGH_PROTEIN_LIMIT} г на 100 г).`"
      icon="fitness_center"/>
    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded" class="text-grey">
      Данные ещё не загружены.
    </div>
    <ProductCardList v-else :products="highProtein" empty-text="Высокобелковых продуктов пока нет" />
  </q-page>
</template>