'use client'

import { TaskForm } from '@/components/task/task-form'
import { TaskList } from '@/components/task/task-list'

export default function TasksPage() {
  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <TaskForm />
      <TaskList status="todo" />
    </div>
  )
}
