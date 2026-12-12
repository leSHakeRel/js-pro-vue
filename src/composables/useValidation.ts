import type { ValidationRule } from '../types'

/** Обязательное поле */
export function required(message = 'Заполните поле'): ValidationRule {
  return (value) => (value.trim() ? null : message)
}

/** Минимальная длина */
export function minLength(length: number): ValidationRule {
  return (value) => (value.trim().length >= length ? null : `Не менее ${length} символов`)
}

/** Максимальная длина */
export function maxLength(length: number): ValidationRule {
  return (value) => (value.trim().length <= length ? null : `Не более ${length} символов`)
}

/** Первая найденная ошибка для значения */
export function validate(value: string, rules: ValidationRule[] = []): string | null {
  for (const rule of rules) {
    const error = rule(value)
    if (error) return error
  }

  return null
}

/**
 * Композиционная функция с набором переиспользуемых валидаторов.
 * Используется и напрямую в компонентах, и внутри useForm.
 */
export function useValidation() {
  return { required, minLength, maxLength, validate }
}
