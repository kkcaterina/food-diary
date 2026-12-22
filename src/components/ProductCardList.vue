<script setup>
import ProductCard from './ProductCard.vue'

defineProps({
  products: { type: Array, required: true },
  emptyText: { type: String, default: 'Продуктов нет' },
})
</script>

<template>
  <div v-if="!products.length" class="text-grey q-pa-md text-center">
    {{ emptyText }}
  </div>
  <div v-else class="row q-col-gutter-md">
    <div v-for="p in products" :key="p.id" class="col-12 col-sm-6 col-md-4 col-lg-3">
      <ProductCard :product="p" />
    </div>
  </div>
</template>