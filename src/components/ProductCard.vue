<script setup>
const props = defineProps({
  product: { type: Object, required: true },
})
</script>

<template>
  <q-card flat bordered clickable v-ripple @click="$router.push({ name: 'product', params: { id: product.id } })">
    <q-card-section>
      <div class="row items-center no-wrap q-mb-xs">
        <div class="text-subtitle1 ellipsis col">{{ product.name }}</div>
        <q-badge color="primary" outline class="q-ml-sm">
          {{ product.category || '—' }}
        </q-badge>
      </div>
      <div class="row q-col-gutter-sm text-center">
        <div class="col-3">
          <div class="text-h6 text-orange-8">{{ product.calories }}</div>
          <div class="text-caption text-grey">ккал</div>
        </div>
        <div class="col-3">
          <div class="text-h6">{{ product.protein }} г</div>
          <div class="text-caption text-grey">белки</div>
        </div>
        <div class="col-3">
          <div class="text-h6">{{ product.fat }} г</div>
          <div class="text-caption text-grey">жиры</div>
        </div>
        <div class="col-3">
          <div class="text-h6">{{ product.carbs }} г</div>
          <div class="text-caption text-grey">углеводы</div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>

<style scoped>
.product-card {
  transition: transform .12s ease, box-shadow .12s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, .12);
}
</style>