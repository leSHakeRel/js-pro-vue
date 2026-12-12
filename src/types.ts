/** Сущность задачи */
export interface Task {
  id: number
  title: string
  done: boolean
  createdAt: number
}

/** Правило валидации: null — ошибок нет, строка — текст ошибки */
export type ValidationRule = (value: string) => string | null

/** Правила валидации по полям формы */
export type ValidationRules<T extends Record<string, string>> = Partial<
  Record<keyof T, ValidationRule[]>
>

/** Ошибки формы по полям */
export type FormErrors<T extends Record<string, string>> = Partial<Record<keyof T, string>>

/** Производная статистика по задачам */
export interface TaskStats {
  total: number
  active: number
  done: number
  progress: number
}
