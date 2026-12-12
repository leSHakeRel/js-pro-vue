import { describe, expect, it } from 'vitest'
import { maxLength, minLength, required, useValidation, validate } from './useValidation'

describe('useValidation', () => {
  describe('required', () => {
    it('возвращает сообщение по умолчанию для пустого значения', () => {
      expect(required()('   ')).toBe('Заполните поле')
    })

    it('поддерживает пользовательское сообщение и пропускает заполненное поле', () => {
      const rule = required('Введите заголовок')
      expect(rule('   ')).toBe('Введите заголовок')
      expect(rule('  задача  ')).toBeNull()
    })
  })

  describe('minLength / maxLength', () => {
    it('проверяет минимальную длину с учётом trim', () => {
      const rule = minLength(3)
      expect(rule('  ab ')).toBe('Не менее 3 символов')
      expect(rule('  abc ')).toBeNull()
    })

    it('проверяет максимальную длину с учётом trim', () => {
      const rule = maxLength(5)
      expect(rule('  abcdef ')).toBe('Не более 5 символов')
      expect(rule('  abcde ')).toBeNull()
    })
  })

  describe('validate', () => {
    it('возвращает null без правил и для валидного значения', () => {
      expect(validate('anything')).toBeNull()
      expect(validate('abc', [required(), minLength(3)])).toBeNull()
    })

    it('возвращает первую найденную ошибку', () => {
      expect(validate('', [required('пусто'), minLength(5)])).toBe('пусто')
      expect(validate('a', [required(), minLength(3), maxLength(1)])).toBe(
        'Не менее 3 символов',
      )
    })
  })

  it('useValidation предоставляет все валидаторы', () => {
    const v = useValidation()
    expect(v.required).toBe(required)
    expect(v.minLength).toBe(minLength)
    expect(v.maxLength).toBe(maxLength)
    expect(v.validate).toBe(validate)
  })
})
