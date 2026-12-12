<script setup lang="ts">
import { computed } from 'vue'
import TaskFilters from './components/TaskFilters.vue'
import TaskForm from './components/TaskForm.vue'
import TaskList from './components/TaskList.vue'
import TaskStats from './components/TaskStats.vue'
import { useTasks } from './composables/useTasks'

const { filter, filteredTasks, stats, addTask, toggleTask, removeTask, clearCompleted } =
  useTasks()

const hasFilter = computed(() => filter.value.trim().length > 0)
</script>

<template>
  <main class="app">
    <header class="header">
      <h1>Todo · Composition API</h1>
      <p>Компоненты, props/emits и переиспользуемые use* композиции</p>
    </header>

    <div class="layout">
      <div class="column">
        <TaskForm @add="addTask" />
        <TaskStats :stats="stats" />

        <button
          v-if="stats.done > 0"
          type="button"
          class="ghost"
          @click="clearCompleted"
        >
          Очистить выполненные
        </button>
      </div>

      <div class="column">
        <TaskFilters v-model="filter" />

        <p
          v-if="hasFilter"
          class="found"
        >
          Найдено: {{ filteredTasks.length }}
        </p>

        <TaskList
          :tasks="filteredTasks"
          @toggle="toggleTask"
          @remove="removeTask"
        />
      </div>
    </div>
  </main>
</template>
