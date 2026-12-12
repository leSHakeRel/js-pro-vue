import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { TaskStats as TaskStatsData } from '../types'
import TaskStats from './TaskStats.vue'

describe('TaskStats', () => {
  it('отображает счётчики и прогресс', () => {
    const stats: TaskStatsData = { total: 4, active: 1, done: 3, progress: 75 }
    const wrapper = mount(TaskStats, { props: { stats } })

    expect(wrapper.find('h2').text()).toBe('Статистика')
    expect(wrapper.findAll('.stat strong').map((item) => item.text())).toEqual(['4', '1', '3'])
    expect(wrapper.find('.progress-fill').attributes('style')).toContain('width: 75%')
    expect(wrapper.find('.progress-row span').text()).toBe('75%')
  })

  it('отображает 0% для пустой статистики', () => {
    const stats: TaskStatsData = { total: 0, active: 0, done: 0, progress: 0 }
    const wrapper = mount(TaskStats, { props: { stats } })

    expect(wrapper.find('.progress-fill').attributes('style')).toContain('width: 0%')
    expect(wrapper.find('.progress-row span').text()).toBe('0%')
  })
})
