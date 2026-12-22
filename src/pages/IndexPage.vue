<script setup>
import { storeToRefs } from 'pinia'
import { useProductsStore } from '../stores/products'

const store = useProductsStore()
const {
  products, total, averageCalories, highProteinCount, lowCalorieCount,
  bestProduct, loading, loaded,
} = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <h4 class="q-mt-none">Дневник питания</h4>
    <q-spinner v-if="loading" color="primary" size="40px" />
    <div v-else-if="!loaded">Данные ещё не загружены.</div>
    <div v-else>
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Всего продуктов</div>
              <div class="text-h5">{{ total }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Средняя калорийность</div>
              <div class="text-h5">{{ averageCalories }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Высокобелковых</div>
              <div class="text-h5">{{ highProteinCount }}</div>
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-caption text-grey">Низкокалорийных</div>
              <div class="text-h5">{{ lowCalorieCount }}</div>
            </q-card-section>
          </q-card>
        </div>
      </div>
      <q-card flat bordered class="q-mb-md">
        <q-card-section>
          <div class="text-subtitle1 q-mb-sm">Самый белковый продукт</div>
          <div v-if="bestProduct">
            {{ bestProduct.name }} — белки: <b>{{ bestProduct.protein }} г</b>
          </div>
          <div v-else class="text-grey">Пока нет продуктов</div>
        </q-card-section>
      </q-card>
      <q-list bordered separator>
        <q-item v-for="p in products" :key="p.id" clickable :to="{ name: 'product', params: { id: p.id } }">
          <q-item-section>{{ p.name }}</q-item-section>
          <q-item-section side>{{ p.calories }} ккал</q-item-section>
        </q-item>
      </q-list>
      <q-btn class="q-mt-md" color="primary" label="К таблице" :to="{ name: 'products' }" />
    </div>
  </q-page>
</template>