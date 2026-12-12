<script setup lang="ts">
import { watch } from 'vue'
import { useForm } from '../composables/useForm'
import { maxLength } from '../composables/useValidation'

defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

// Переиспользование того же useForm с другим полем и правилами
const { values, errors } = useForm({ query: '' }, { query: [maxLength(30)] })

// watch: каждое изменение поля уходит родителю через emit (v-model)
watch(
  () => values.query,
  (query) => emit('update:modelValue', query.trim()),
)
</script>

<template>
  <form
    class="card"
    @submit.prevent
  >
    <h2>Поиск</h2>

    <label for="task-query">Название задачи</label>
    <input
      id="task-query"
      v-model="values.query"
      type="search"
      placeholder="Введите часть названия"
      :class="{ invalid: Boolean(errors.query) }"
    >

    <p
      v-if="errors.query"
      class="error"
    >
      {{ errors.query }}
    </p>

    <button
      type="button"
      class="ghost"
      @click="values.query = ''"
    >
      Сбросить
    </button>
  </form>
</template>
