'use client'

import { useTasks } from '@/hooks/use-tasks'
import { useUpdateTask } from '@/hooks/use-tasks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function FocusPage() {
  const { data: tasks, isLoading } = useTasks('todo')
  const updateTask = useUpdateTask()

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="h-32 w-64 animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  const topTask = tasks?.[0]

  if (!topTask) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center gap-4 px-4">
        <p className="text-4xl">🎉</p>
        <p className="text-xl font-medium">全タスク完了!</p>
        <p className="text-muted-foreground">
          新しいタスクを追加するか、ゆっくり休んでください
        </p>
      </div>
    )
  }

  function handleComplete() {
    if (!topTask) return
    updateTask.mutate({ id: topTask.id, status: 'done' })
  }

  function handleSkip() {
    // フェーズ2でスコアリング実装後にスキップロジック追加
  }

  const formattedDueDate = topTask.dueDate
    ? new Date(topTask.dueDate).toLocaleString('ja-JP', {
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4">
      <p className="mb-4 text-sm text-muted-foreground">今やるべきこと</p>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mb-2 flex justify-center gap-2">
            <Badge variant="outline">優先度 {topTask.priority}</Badge>
            <Badge variant="secondary">
              エネルギー {topTask.energyRequired}
            </Badge>
          </div>
          <CardTitle className="text-2xl">{topTask.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          {topTask.description && (
            <p className="text-muted-foreground">{topTask.description}</p>
          )}
          <div className="flex flex-wrap justify-center gap-3 text-sm text-muted-foreground">
            {topTask.estimatedMinutes && (
              <span>{topTask.estimatedMinutes}分</span>
            )}
            {formattedDueDate && <span>締切: {formattedDueDate}</span>}
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              className="flex-1"
              size="lg"
              onClick={handleComplete}
              disabled={updateTask.isPending}
            >
              完了!
            </Button>
            <Button
              className="flex-1"
              size="lg"
              variant="outline"
              onClick={handleSkip}
            >
              スキップ
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
