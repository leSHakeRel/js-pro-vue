import { computed, ref, watch } from 'vue'
import type { Task, TaskStats } from '../types'

const STORAGE_KEY = 'vue-composition-todo'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false

  const task = value as Record<string, unknown>

  return (
    typeof task.id === 'number' &&
    typeof task.title === 'string' &&
    typeof task.done === 'boolean' &&
    typeof task.createdAt === 'number'
  )
}

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isTask) : []
  } catch {
    return []
  }
}

/** Единый источник данных о задачах + производные значения */
export function useTasks() {
  const tasks = ref<Task[]>(loadTasks())
  const filter = ref('')

  let nextId = Math.max(0, ...tasks.value.map((task) => task.id)) + 1

  const filteredTasks = computed(() => {
    const query = filter.value.trim().toLowerCase()
    if (!query) return tasks.value

    return tasks.value.filter((task) => task.title.toLowerCase().includes(query))
  })

  const stats = computed<TaskStats>(() => {
    const total = tasks.value.length
    const done = tasks.value.filter((task) => task.done).length

    return {
      total,
      done,
      active: total - done,
      progress: total === 0 ? 0 : Math.round((done / total) * 100),
    }
  })

  function addTask(title: string) {
    const cleaned = title.trim()
    if (!cleaned) return

    tasks.value.push({
      id: nextId++,
      title: cleaned,
      done: false,
      createdAt: Date.now(),
    })
  }

  function toggleTask(id: number) {
    const task = tasks.value.find((item) => item.id === id)
    if (task) task.done = !task.done
  }

  function removeTask(id: number) {
    tasks.value = tasks.value.filter((task) => task.id !== id)
  }

  function clearCompleted() {
    tasks.value = tasks.value.filter((task) => !task.done)
  }

  // watch: любые изменения списка автоматически сохраняются
  watch(
    tasks,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        console.log('приватный режим / отсутствие хранилища — просто игнорируем');
      }
    },
    { deep: true },
  )

  return {
    tasks,
    filter,
    filteredTasks,
    stats,
    addTask,
    toggleTask,
    removeTask,
    clearCompleted,
  }
}
