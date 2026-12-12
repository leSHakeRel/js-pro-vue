<script setup lang="ts">
import type { TaskStats } from '../types'

defineProps<{ stats: TaskStats }>()
</script>

<template>
  <section class="card">
    <h2>Статистика</h2>

    <div class="stats-grid">
      <div class="stat">
        <strong>{{ stats.total }}</strong>
        <span>всего</span>
      </div>
      <div class="stat">
        <strong>{{ stats.active }}</strong>
        <span>активных</span>
      </div>
      <div class="stat">
        <strong>{{ stats.done }}</strong>
        <span>выполнено</span>
      </div>
    </div>

    <div class="progress-row">
      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: `${stats.progress}%` }"
        />
      </div>
      <span>{{ stats.progress }}%</span>
    </div>
  </section>
</template>
