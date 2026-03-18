'use client'

import { useTasks } from '@/hooks/use-tasks'
import { TaskCard } from '@/components/task/task-card'

interface TaskListProps {
  readonly status?: string
}

export function TaskList({ status }: TaskListProps) {
  const { data: tasks, isLoading, error } = useTasks(status)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <p className="text-center text-sm text-red-500">
        タスクの取得に失敗しました: {error.message}
      </p>
    )
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-muted-foreground">タスクがありません</p>
        <p className="text-sm text-muted-foreground">
          上のボタンからタスクを追加しましょう
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
    </div>
  )
}
