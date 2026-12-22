<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: '' },
})
</script>

<template>
  <q-card flat bordered class="q-mb-lg"">
    <q-card-section>
      <div class="row items-center no-wrap q-gutter-md">
        <q-icon v-if="icon" :name="icon" size="40px" />
        <div>
          <div class="text-h5">{{ title }}</div>
          <div v-if="description" class="text-body2">
            {{ description }}
          </div>
        </div>
      </div>
    </q-card-section>
  </q-card>
</template>