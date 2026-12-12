import { computed, reactive, ref } from 'vue'
import type { FormErrors, ValidationRules } from '../types'
import { useValidation } from './useValidation'

type FormValues = Record<string, string>

/**
 * Универсальная логика формы: состояние полей, «тронутость», ошибки,
 * валидность и отправка. Переиспользуется в TaskForm и TaskFilters
 * с разными наборами полей и правил.
 */
export function useForm<T extends FormValues>(
  initialValues: T,
  rules: ValidationRules<T> = {},
) {
  const { validate } = useValidation()

  const values = reactive({ ...initialValues }) as T
  const touched = reactive(
    Object.fromEntries(Object.keys(initialValues).map((key) => [key, false])) as Record<
      keyof T,
      boolean
    >,
  ) as Record<keyof T, boolean>
  const submitted = ref(false)

  const errors = computed<FormErrors<T>>(() => {
    const result: FormErrors<T> = {}

    for (const key of Object.keys(values) as (keyof T)[]) {
      const error = validate(values[key], rules[key] ?? [])
      if (error) result[key] = error
    }

    return result
  })

  const isValid = computed(() => Object.keys(errors.value).length === 0)

  function touch(field: keyof T) {
    touched[field] = true
  }

  function reset() {
    Object.assign(values, initialValues)

    for (const key of Object.keys(touched) as (keyof T)[]) {
      touched[key] = false
    }

    submitted.value = false
  }

  function handleSubmit(submit: (values: T) => void) {
    submitted.value = true

    for (const key of Object.keys(touched) as (keyof T)[]) {
      touched[key] = true
    }

    if (!isValid.value) return

    submit({ ...values } as T)
  }

  return { values, touched, submitted, errors, isValid, touch, reset, handleSubmit }
}
