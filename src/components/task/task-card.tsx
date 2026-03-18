'use client'

import type { Task } from '@/types/task'
import { useUpdateTask, useDeleteTask } from '@/hooks/use-tasks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const priorityLabels: Record<number, string> = {
  1: '最高',
  2: '高',
  3: '中',
  4: '低',
  5: '最低',
}

const energyLabels: Record<number, string> = {
  1: '楽',
  2: 'やや楽',
  3: '普通',
  4: 'やや重い',
  5: '重い',
}

interface TaskCardProps {
  readonly task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()

  function handleComplete() {
    updateTask.mutate({ id: task.id, status: 'done' })
  }

  function handleDelete() {
    deleteTask.mutate(task.id)
  }

  const formattedDueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleString('ja-JP', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  return (
    <Card className={isOverdue ? 'border-red-300' : undefined}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-tight">
            {task.title}
          </CardTitle>
          <div className="flex shrink-0 gap-1">
            <Badge variant="outline">P{task.priority}</Badge>
            <Badge variant="secondary">E{task.energyRequired}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {task.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {task.description}
          </p>
        )}
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>優先度: {priorityLabels[task.priority]}</span>
          <span>エネルギー: {energyLabels[task.energyRequired]}</span>
          {task.estimatedMinutes && <span>{task.estimatedMinutes}分</span>}
          {formattedDueDate && (
            <span className={isOverdue ? 'text-red-500 font-medium' : ''}>
              締切: {formattedDueDate}
            </span>
          )}
        </div>
        {task.status !== 'done' && (
          <div className="flex gap-2 pt-1">
            <Button size="sm" onClick={handleComplete} disabled={updateTask.isPending}>
              完了
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteTask.isPending}
            >
              削除
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
