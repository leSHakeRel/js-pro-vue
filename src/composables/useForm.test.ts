import { describe, expect, it, vi } from 'vitest'
import { useForm } from './useForm'
import { maxLength, minLength, required } from './useValidation'

const rules = {
  title: [required('Введите название'), minLength(3)],
  note: [maxLength(5)],
}

describe('useForm', () => {
  it('инициализирует значения, не тронутые поля и валидное состояние', () => {
    const form = useForm({ title: 'abc', note: '' }, rules)

    expect(form.values.title).toBe('abc')
    expect(form.values.note).toBe('')
    expect(form.touched.title).toBe(false)
    expect(form.touched.note).toBe(false)
    expect(form.submitted.value).toBe(false)
    expect(form.errors.value).toEqual({})
    expect(form.isValid.value).toBe(true)
  })

  it('вычисляет ошибки по правилам и отслеживает тронутые поля', () => {
    const form = useForm({ title: '', note: 'слишком длинный' }, rules)

    expect(form.errors.value).toEqual({
      title: 'Введите название',
      note: 'Не более 5 символов',
    })
    expect(form.isValid.value).toBe(false)

    form.touch('title')
    expect(form.touched.title).toBe(true)
    expect(form.touched.note).toBe(false)
  })

  it('reset возвращает начальные значения и сбрасывает флаги', () => {
    const form = useForm({ title: 'abc', note: '' }, rules)

    form.values.title = 'изменено'
    form.values.note = '123456'
    form.touch('title')
    form.submitted.value = true

    form.reset()

    expect(form.values.title).toBe('abc')
    expect(form.values.note).toBe('')
    expect(form.touched.title).toBe(false)
    expect(form.submitted.value).toBe(false)
  })

  it('handleSubmit передаёт копию values и помечает все поля при валидной форме', () => {
    const form = useForm({ title: 'abc', note: '' }, rules)
    const submit = vi.fn()

    form.handleSubmit(submit)

    expect(submit).toHaveBeenCalledTimes(1)
    expect(submit).toHaveBeenCalledWith({ title: 'abc', note: '' })
    expect(form.submitted.value).toBe(true)
    expect(form.touched.title).toBe(true)
    expect(form.touched.note).toBe(true)

    const passedValues = submit.mock.calls[0][0] as { title: string; note: string }
    passedValues.title = 'мутация копии'
    expect(form.values.title).toBe('abc')
  })

  it('handleSubmit не вызывает callback для невалидной формы, но выставляет флаги', () => {
    const form = useForm({ title: '', note: '' }, rules)
    const submit = vi.fn()

    form.handleSubmit(submit)

    expect(submit).not.toHaveBeenCalled()
    expect(form.submitted.value).toBe(true)
    expect(form.touched.title).toBe(true)
    expect(form.touched.note).toBe(true)
  })

  it('работает без правил валидации по умолчанию', () => {
    const form = useForm({ query: '' })
    const submit = vi.fn()

    expect(form.isValid.value).toBe(true)
    form.handleSubmit(submit)

    expect(submit).toHaveBeenCalledWith({ query: '' })
  })
})
