import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TaskFilters from './TaskFilters.vue'

describe('TaskFilters', () => {
  it('рендерит поле поиска и эмитит обрезанное значение через v-model', async () => {
    const wrapper = mount(TaskFilters, { props: { modelValue: '' } })

    expect(wrapper.find('h2').text()).toBe('Поиск')

    await wrapper.find('#task-query').setValue('  молоко  ')

    expect(wrapper.emitted('update:modelValue')).toEqual([['молоко']])
  })

  it('показывает ошибку и подсвечивает поле при превышении длины', async () => {
    const wrapper = mount(TaskFilters, { props: { modelValue: '' } })

    await wrapper.find('#task-query').setValue('a'.repeat(31))

    expect(wrapper.find('.error').text()).toBe('Не более 30 символов')
    expect(wrapper.find('#task-query').classes()).toContain('invalid')
  })

  it('submit формы не вызывает дополнительных событий', async () => {
    const wrapper = mount(TaskFilters, { props: { modelValue: '' } })

    await wrapper.find('#task-query').setValue('молоко')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('update:modelValue')).toEqual([['молоко']])
  })

  it('кнопка сброса очищает поле и эмитит пустую строку', async () => {
    const wrapper = mount(TaskFilters, { props: { modelValue: 'молоко' } })
    const input = wrapper.find('#task-query')

    await input.setValue('молоко')
    await wrapper.find('button').trigger('click')

    expect((input.element as HTMLInputElement).value).toBe('')
    const emitted = wrapper.emitted('update:modelValue') ?? []
    expect(emitted[emitted.length - 1]).toEqual([''])
  })
})
