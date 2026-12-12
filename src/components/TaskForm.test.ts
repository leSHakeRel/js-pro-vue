import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TaskForm from './TaskForm.vue'

describe('TaskForm', () => {
  it('рендерит форму, подсказку и кнопку в невалидном состоянии', () => {
    const wrapper = mount(TaskForm)

    expect(wrapper.find('h2').text()).toBe('Новая задача')
    expect(wrapper.find('.hint-text').text()).toBe('От 3 до 60 символов')
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.error').exists()).toBe(false)
  })

  it('показывает ошибку после blur и подсвечивает поле', async () => {
    const wrapper = mount(TaskForm)
    const input = wrapper.find('#task-title')

    await input.setValue('ab')
    await input.trigger('blur')

    expect(wrapper.find('.error').text()).toBe('Не менее 3 символов')
    expect(input.classes()).toContain('invalid')
    expect(wrapper.find('.hint-text').exists()).toBe(false)
    expect(wrapper.emitted('add')).toBeUndefined()
  })

  it('показывает обязательность поля при пустом вводе после blur', async () => {
    const wrapper = mount(TaskForm)

    await wrapper.find('#task-title').trigger('blur')

    expect(wrapper.find('.error').text()).toBe('Заполните поле')
  })

  it('проверяет максимальную длину заголовка', async () => {
    const wrapper = mount(TaskForm)

    await wrapper.find('#task-title').setValue('a'.repeat(61))
    await wrapper.find('form').trigger('submit')

    expect(wrapper.find('.error').text()).toBe('Не более 60 символов')
    expect(wrapper.emitted('add')).toBeUndefined()
  })

  it('не эмитит событие при невалидной отправке', async () => {
    const wrapper = mount(TaskForm)

    await wrapper.find('#task-title').setValue('ab')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('add')).toBeUndefined()
  })

  it('эмитит обрезанный заголовок и сбрасывает форму после успешной отправки', async () => {
    const wrapper = mount(TaskForm)
    const input = wrapper.find('#task-title')

    await input.setValue('  Купить молоко  ')
    expect(wrapper.find('button').attributes('disabled')).toBeUndefined()

    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('add')).toEqual([['Купить молоко']])
    expect((input.element as HTMLInputElement).value).toBe('')
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })
})
