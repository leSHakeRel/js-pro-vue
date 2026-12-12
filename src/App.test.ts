import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from './App.vue'

describe('App', () => {
  it('проходит сценарий: добавление, статистика, поиск, toggle, удаление и очистка', async () => {
    const wrapper = mount(App)

    const buttonByText = (text: string) =>
      wrapper.findAll('button').find((button) => button.text() === text)

    // Начальное состояние
    expect(wrapper.find('.empty').exists()).toBe(true)
    expect(wrapper.findAll('.stat strong').map((item) => item.text())).toEqual(['0', '0', '0'])
    expect(wrapper.find('.found').exists()).toBe(false)
    expect(buttonByText('Очистить выполненные')).toBeUndefined()

    // Добавление задач
    const titleInput = wrapper.find('#task-title')
    await titleInput.setValue('Купить молоко')
    await wrapper.findAll('form')[0].trigger('submit')

    expect(wrapper.findAll('li')).toHaveLength(1)
    expect(wrapper.find('.task-title').text()).toBe('Купить молоко')
    expect(wrapper.findAll('.stat strong').map((item) => item.text())).toEqual(['1', '1', '0'])

    await titleInput.setValue('Позвонить маме')
    await wrapper.findAll('form')[0].trigger('submit')

    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(wrapper.findAll('.stat strong').map((item) => item.text())).toEqual(['2', '2', '0'])

    // Переключение задачи: статистика и кнопка очистки
    await wrapper.findAll('input[type="checkbox"]')[0].trigger('change')

    expect(wrapper.findAll('li')[0].classes()).toContain('done')
    expect(wrapper.findAll('.stat strong').map((item) => item.text())).toEqual(['2', '1', '1'])
    expect(wrapper.find('.progress-row span').text()).toBe('50%')
    expect(buttonByText('Очистить выполненные')).toBeDefined()

    // Поиск без учёта регистра
    await wrapper.find('#task-query').setValue('МОЛОКО')

    expect(wrapper.find('.found').text()).toBe('Найдено: 1')
    expect(wrapper.findAll('li')).toHaveLength(1)
    expect(wrapper.find('.task-title').text()).toBe('Купить молоко')

    // Сброс поиска
    await buttonByText('Сбросить')!.trigger('click')

    expect(wrapper.find('.found').exists()).toBe(false)
    expect(wrapper.findAll('li')).toHaveLength(2)

    // Удаление и очистка выполненных
    await wrapper.findAll('button.remove')[1].trigger('click')
    expect(wrapper.findAll('li')).toHaveLength(1)

    await buttonByText('Очистить выполненные')!.trigger('click')

    expect(wrapper.findAll('li')).toHaveLength(0)
    expect(wrapper.find('.empty').exists()).toBe(true)
    expect(buttonByText('Очистить выполненные')).toBeUndefined()
  })
})
