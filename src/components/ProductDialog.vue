<script setup>
import { reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { CATEGORIES, STATUSES } from '../constants'

const $q = useQuasar()
const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  product: { type: Object, default: null },
  saving: { type: Boolean, default: false },
})
const emit = defineEmits(['save'])

const step = ref(1)

const form = reactive({
  name: '',
  category: '',
  calories: '',
  protein: '',
  fat: '',
  carbs: '',
  addedDate: '',
  status: 'active',
  excludeReason: '',
})

watch(
  () => props.product,
  (p) => {
    Object.assign(form, {
      name: p?.name ?? '',
      category: p?.category ?? '',
      calories: p?.calories ?? '',
      protein: p?.protein ?? '',
      fat: p?.fat ?? '',
      carbs: p?.carbs ?? '',
      addedDate: p?.addedDate ?? '',
      status: p?.status ?? 'active',
      excludeReason: p?.excludeReason ?? '',
    })
    step.value = 1
  },
  { immediate: true }
)

watch(show, (isOpen) => { if (isOpen) step.value = 1 })

const nameRules = [(v) => (v && v.trim().length >= 2) || 'Минимум 2 символа']
const numberRule = (label, min, max) => (v) => {
  if (v === '' || v === null) return `Введите ${label}`
  const n = Number(v)
  if (isNaN(n)) return 'Число'
  if (n < min || n > max) return `${label}: от ${min} до ${max}`
  return true
}
const caloriesRules = [numberRule('калорийность', 0, 1000)]
const proteinRules = [numberRule('белки', 0, 100)]
const fatRules = [numberRule('жиры', 0, 100)]
const carbsRules = [numberRule('углеводы', 0, 100)]
const dateRules = [(v) => !!v || 'Укажите дату']

const excludeReasonRules = [
  (val) => {
    if (form.status !== 'excluded') return true
    return (val && val.trim().length > 0) || 'Укажите причину исключения'
  },
]

function onSubmit() {
  if (props.saving) return
  emit('save', {
    name: form.name.trim(),
    category: form.category,
    calories: Number(form.calories),
    protein: Number(form.protein),
    fat: Number(form.fat),
    carbs: Number(form.carbs),
    addedDate: form.addedDate,
    status: form.status,
    excludeReason: form.status === 'excluded' ? form.excludeReason.trim() : '',
  })
}

function statusLabel(s) {
  return STATUSES.find(x => x.value === s)?.label || s
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 340px; max-width: 95vw">
      <q-card-section>
        <div class="text-h6">
          {{ product ? 'Редактирование' : 'Новый продукт' }}
        </div>
      </q-card-section>
      <q-stepper v-model="step" vertical animated flat header-class="text-primary">
        <q-step :name="1" title="Основное" icon="restaurant" :done="step > 1">
          <q-form @submit="step = 2" class="q-gutter-md">
            <q-input v-model="form.name" label="Название *" outlined autofocus
              :rules="nameRules" :disable="saving" />
            <q-select v-model="form.category" :options="CATEGORIES"
              label="Категория *" emit-value map-options outlined
              :rules="[(v) => !!v || 'Выберите категорию']"
              :disable="saving" />
            <q-stepper-navigation>
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
              <q-btn flat label="Отмена" v-close-popup :disable="saving" class="q-ml-sm" />
            </q-stepper-navigation>
          </q-form>
        </q-step>
        <q-step :name="2" title="КБЖУ и дата" icon="calculate" :done="step > 2">
          <q-form @submit="step = 3" class="q-gutter-md">
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input v-model="form.calories" label="Калории (ккал) *"
                  type="number" outlined :rules="caloriesRules" :disable="saving" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="form.protein" label="Белки (г) *"
                  type="number" outlined :rules="proteinRules" :disable="saving" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="form.fat" label="Жиры (г) *"
                  type="number" outlined :rules="fatRules" :disable="saving" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="form.carbs" label="Углеводы (г) *"
                  type="number" outlined :rules="carbsRules" :disable="saving" />
              </div>
            </div>
            <q-input v-model="form.addedDate" label="Дата добавления *" outlined
              :rules="dateRules" :disable="saving">
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="form.addedDate" mask="YYYY-MM-DD"
                      :dark="$q.dark.isActive">
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Закрыть" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
            <q-option-group v-model="form.status" :options="STATUSES"
              color="primary" inline />
            <q-input v-if="form.status === 'excluded'"
              v-model="form.excludeReason" label="Причина исключения *" outlined
              :rules="excludeReasonRules" :disable="saving" />
            <q-stepper-navigation>
              <q-btn flat label="Назад" @click="step = 1" :disable="saving" class="q-mr-sm" />
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
            </q-stepper-navigation>
          </q-form>
        </q-step>
        <q-step :name="3" title="Подтверждение" icon="check">
          <q-list bordered separator class="q-mb-md">
            <q-item>
              <q-item-section>Название</q-item-section>
              <q-item-section side>{{ form.name }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Категория</q-item-section>
              <q-item-section side>{{ form.category }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Калории</q-item-section>
              <q-item-section side>{{ form.calories }} ккал</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Б / Ж / У</q-item-section>
              <q-item-section side>
                {{ form.protein }} / {{ form.fat }} / {{ form.carbs }} г
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Дата</q-item-section>
              <q-item-section side>{{ form.addedDate }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Статус</q-item-section>
              <q-item-section side>{{ statusLabel(form.status) }}</q-item-section>
            </q-item>
            <q-item v-if="form.status === 'excluded'">
              <q-item-section>Причина исключения</q-item-section>
              <q-item-section side>{{ form.excludeReason }}</q-item-section>
            </q-item>
          </q-list>
          <q-stepper-navigation>
            <q-btn flat label="Назад" @click="step = 2" :disable="saving" class="q-mr-sm" />
            <q-btn color="positive" label="Сохранить" @click="onSubmit"
              :loading="saving" :disable="saving" />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
    </q-card>
  </q-dialog>
</template>