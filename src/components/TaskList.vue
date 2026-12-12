<script setup lang="ts">
import type { Task } from '../types'

defineProps<{ tasks: Task[] }>()
const emit = defineEmits<{ toggle: [id: number]; remove: [id: number] }>()
</script>

<template>
  <section class="card">
    <h2>Список задач</h2>

    <p
      v-if="tasks.length === 0"
      class="empty"
    >
      Здесь пока пусто — добавь первую задачу
    </p>

    <ul
      v-else
      class="tasks"
    >
      <li
        v-for="task in tasks"
        :key="task.id"
        :class="{ done: task.done }"
      >
        <input
          type="checkbox"
          :checked="task.done"
          :aria-label="`Выполнить: ${task.title}`"
          @change="emit('toggle', task.id)"
        >

        <span class="task-title">{{ task.title }}</span>

        <button
          type="button"
          class="remove"
          aria-label="Удалить задачу"
          @click="emit('remove', task.id)"
        >
          ×
        </button>
      </li>
    </ul>
  </section>
</template>
