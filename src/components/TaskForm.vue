<script setup lang="ts">
import { useForm } from '../composables/useForm'
import { maxLength, minLength, required } from '../composables/useValidation'

const emit = defineEmits<{ add: [title: string] }>()

// Переиспользование useForm: здесь свои поля и правила валидации
const { values, touched, errors, isValid, touch, handleSubmit, reset } = useForm(
  { title: '' },
  { title: [required(), minLength(3), maxLength(60)] },
)

function submit() {
  handleSubmit((form) => {
    emit('add', form.title.trim())
    reset()
  })
}
</script>

<template>
  <form
    class="card"
    @submit.prevent="submit"
  >
    <h2>Новая задача</h2>

    <label for="task-title">Название</label>
    <input
      id="task-title"
      v-model="values.title"
      type="text"
      placeholder="Что нужно сделать?"
      :class="{ invalid: touched.title && Boolean(errors.title) }"
      @blur="touch('title')"
    >

    <p
      v-if="touched.title && errors.title"
      class="error"
    >
      {{ errors.title }}
    </p>
    <p
      v-else
      class="hint-text"
    >
      От 3 до 60 символов
    </p>

    <button
      type="submit"
      :disabled="!isValid"
    >
      Добавить задачу
    </button>
  </form>
</template>
