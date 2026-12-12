import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import TaskList from './TaskList.vue'

const tasks: Task[] = [
  { id: 1, title: 'Активная', done: false, createdAt: 1000 },
  { id: 2, title: 'Выполненная', done: true, createdAt: 2000 },
]

describe('TaskList', () => {
  it('показывает сообщение для пустого списка', () => {
    const wrapper = mount(TaskList, { props: { tasks: [] } })

    expect(wrapper.find('.empty').text()).toBe('Здесь пока пусто — добавь первую задачу')
    expect(wrapper.find('ul').exists()).toBe(false)
  })

  it('рендерит задачи, их состояние и aria-label', () => {
    const wrapper = mount(TaskList, { props: { tasks } })

    const items = wrapper.findAll('li')
    expect(items).toHaveLength(2)
    expect(items[0].classes()).not.toContain('done')
    expect(items[1].classes()).toContain('done')
    expect(items[0].find('.task-title').text()).toBe('Активная')

    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    expect((checkboxes[0].element as HTMLInputElement).checked).toBe(false)
    expect((checkboxes[1].element as HTMLInputElement).checked).toBe(true)
    expect(checkboxes[0].attributes('aria-label')).toBe('Выполнить: Активная')
  })

  it('эмитит toggle и remove с правильными id', async () => {
    const wrapper = mount(TaskList, { props: { tasks } })

    await wrapper.findAll('input[type="checkbox"]')[0].trigger('change')
    await wrapper.findAll('button.remove')[1].trigger('click')

    expect(wrapper.emitted('toggle')).toEqual([[1]])
    expect(wrapper.emitted('remove')).toEqual([[2]])
  })
})
