import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import type { Task } from '../types'
import { useTasks } from './useTasks'

const STORAGE_KEY = 'vue-composition-todo'

function seed(value: unknown) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
}

function task(id: number, title: string, done = false): Task {
  return { id, title, done, createdAt: id * 1000 }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useTasks — загрузка', () => {
  it('возвращает пустой список, если хранилище пусто', () => {
    expect(useTasks().tasks.value).toEqual([])
  })

  it('загружает корректные задачи из localStorage', () => {
    seed([task(1, 'Первая'), task(2, 'Вторая', true)])

    expect(useTasks().tasks.value).toEqual([
      task(1, 'Первая'),
      task(2, 'Вторая', true),
    ])
  })

  it('возвращает пустой список для битого JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{ не json')

    expect(useTasks().tasks.value).toEqual([])
  })

  it('возвращает пустой список, если в хранилище не массив', () => {
    seed({ id: 1, title: 'Не массив' })

    expect(useTasks().tasks.value).toEqual([])
  })

  it('отфильтровывает объекты, не подходящие под Task', () => {
    seed([
      task(1, 'Валидная'),
      null,
      42,
      { id: '2', title: 'Плохой id', done: false, createdAt: 1 },
      { id: 3, title: 123, done: false, createdAt: 1 },
      { id: 4, title: 'Плохой done', done: 'да', createdAt: 1 },
      { id: 5, title: 'Плохая дата', done: false, createdAt: 'сегодня' },
    ])

    expect(useTasks().tasks.value).toEqual([task(1, 'Валидная')])
  })

  it('не падает, если getItem выбрасывает ошибку', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage denied')
    })

    expect(useTasks().tasks.value).toEqual([])
  })
})

describe('useTasks — мутации', () => {
  it('addTask обрезает заголовок и игнорирует пустой ввод', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-02T03:04:05.000Z'))

    const { tasks, addTask } = useTasks()

    addTask('   ')
    addTask('')
    expect(tasks.value).toEqual([])

    addTask('  Купить молоко  ')
    expect(tasks.value).toEqual([
      {
        id: 1,
        title: 'Купить молоко',
        done: false,
        createdAt: Date.parse('2026-01-02T03:04:05.000Z'),
      },
    ])
  })

  it('addTask продолжает нумерацию с максимального id загруженных задач', () => {
    seed([task(7, 'Старая'), task(3, 'Ещё')])

    const { tasks, addTask } = useTasks()
    addTask('Новая')

    expect(tasks.value[tasks.value.length - 1].id).toBe(8)
  })

  it('toggleTask переключает нужную задачу и игнорирует неизвестный id', () => {
    const { tasks, toggleTask } = useTasks()
    tasks.value.push(task(1, 'Первая'), task(2, 'Вторая'))

    toggleTask(1)
    expect(tasks.value[0].done).toBe(true)
    expect(tasks.value[1].done).toBe(false)

    toggleTask(999)
    expect(tasks.value).toHaveLength(2)
  })

  it('removeTask удаляет задачу по id', () => {
    const { tasks, removeTask } = useTasks()
    tasks.value.push(task(1, 'Первая'), task(2, 'Вторая'))

    removeTask(1)

    expect(tasks.value).toEqual([task(2, 'Вторая')])
  })

  it('clearCompleted удаляет только выполненные задачи', () => {
    const { tasks, clearCompleted } = useTasks()
    tasks.value.push(task(1, 'Активная'), task(2, 'Выполненная', true))

    clearCompleted()

    expect(tasks.value).toEqual([task(1, 'Активная')])
  })
})

describe('useTasks — производные значения', () => {
  it('stats возвращает нули и 0% для пустого списка', () => {
    const { stats } = useTasks()

    expect(stats.value).toEqual({ total: 0, done: 0, active: 0, progress: 0 })
  })

  it('stats считает total/active/done/progress', () => {
    const { tasks, stats } = useTasks()
    tasks.value.push(task(1, 'Одна'), task(2, 'Две'), task(3, 'Три', true))

    expect(stats.value).toEqual({ total: 3, done: 1, active: 2, progress: 33 })
  })

  it('filteredTasks при пустом фильтре возвращает все задачи', () => {
    const { tasks, filteredTasks, filter } = useTasks()
    tasks.value.push(task(1, 'Первая'), task(2, 'Вторая'))

    filter.value = '   '
    expect(filteredTasks.value).toBe(tasks.value)
  })

  it('filteredTasks ищет без учёта регистра и обрезает запрос', () => {
    const { tasks, filteredTasks, filter } = useTasks()
    tasks.value.push(task(1, 'Купить МОЛОКО'), task(2, 'Позвонить маме'))

    filter.value = '  молоко  '
    expect(filteredTasks.value).toEqual([task(1, 'Купить МОЛОКО')])

    filter.value = 'не найдено'
    expect(filteredTasks.value).toEqual([])
  })
})

describe('useTasks — сохранение', () => {
  it('watch записывает изменения списка в localStorage', async () => {
    const { addTask, toggleTask } = useTasks()

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()

    addTask('Новая задача')
    await nextTick()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([
      { id: 1, title: 'Новая задача', done: false, createdAt: expect.any(Number) },
    ])

    toggleTask(1)
    await nextTick()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')[0].done).toBe(true)
  })

  it('не падает, если setItem выбрасывает ошибку', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })

    const { addTask } = useTasks()
    addTask('Задача')

    await expect(nextTick()).resolves.toBeUndefined()
  })
})
