export type TaskStatus = 'todo' | 'doing' | 'done' | 'archived'

export interface Task {
  readonly id: string
  readonly userId: string
  readonly title: string
  readonly description: string | null
  readonly priority: number
  readonly energyRequired: number
  readonly estimatedMinutes: number | null
  readonly dueDate: string | null
  readonly status: TaskStatus
  readonly createdAt: string
}

export interface CreateTaskInput {
  readonly title: string
  readonly description?: string | null
  readonly priority?: number
  readonly energyRequired?: number
  readonly estimatedMinutes?: number | null
  readonly dueDate?: string | null
}

export interface UpdateTaskInput {
  readonly title?: string
  readonly description?: string | null
  readonly priority?: number
  readonly energyRequired?: number
  readonly estimatedMinutes?: number | null
  readonly dueDate?: string | null
  readonly status?: TaskStatus
}
