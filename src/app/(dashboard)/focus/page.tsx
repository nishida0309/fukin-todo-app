'use client'

import { useFocusTask } from '@/hooks/use-focus-task'
import { useUpdateTask } from '@/hooks/use-tasks'
import { useCompletionEffect } from '@/components/focus/completion-effect'
import { EnergySlider } from '@/components/focus/energy-slider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useSwipe } from '@/hooks/use-swipe'
import { useState } from 'react'

export default function FocusPage() {
  const { focusTask, sortedTasks, isLoading } = useFocusTask()
  const updateTask = useUpdateTask()
  const { trigger: triggerCompletion } = useCompletionEffect()
  const [completedCount, setCompletedCount] = useState(0)
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set())

  const swipeHandlers = useSwipe({
    onSwipeLeft: () => {
      // 左スワイプ = 完了
      const task = sortedTasks.find((t) => !skippedIds.has(t.id)) ?? focusTask
      if (!task) return
      updateTask.mutate(
        { id: task.id, status: 'done' },
        {
          onSuccess: () => {
            triggerCompletion()
            setCompletedCount((c) => c + 1)
          },
        },
      )
    },
    onSwipeRight: () => {
      // 右スワイプ = スキップ
      const task = sortedTasks.find((t) => !skippedIds.has(t.id)) ?? focusTask
      if (!task) return
      setSkippedIds((prev) => new Set([...prev, task.id]))
    },
  })

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="h-32 w-64 animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  // スキップされていないタスクの中で最初のものを表示
  const currentTask =
    sortedTasks.find((t) => !skippedIds.has(t.id)) ?? focusTask

  if (!currentTask) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center gap-4 px-4">
        <p className="text-4xl">🎉</p>
        <p className="text-xl font-medium">全タスク完了!</p>
        <p className="text-muted-foreground">
          新しいタスクを追加するか、ゆっくり休んでください
        </p>
        {completedCount > 0 && (
          <p className="text-sm text-muted-foreground">
            今日 {completedCount} 件完了しました
          </p>
        )}
      </div>
    )
  }

  function handleComplete() {
    if (!currentTask) return
    updateTask.mutate(
      { id: currentTask.id, status: 'done' },
      {
        onSuccess: () => {
          triggerCompletion()
          setCompletedCount((c) => c + 1)
        },
      },
    )
  }

  function handleSkip() {
    if (!currentTask) return
    setSkippedIds((prev) => new Set([...prev, currentTask.id]))
  }

  function handleLater() {
    if (!currentTask) return
    updateTask.mutate({ id: currentTask.id, status: 'archived' })
  }

  const formattedDueDate = currentTask.dueDate
    ? new Date(currentTask.dueDate).toLocaleString('ja-JP', {
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  const isOverdue =
    currentTask.dueDate && new Date(currentTask.dueDate) < new Date()

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col items-center justify-center gap-6 px-4">
      <EnergySlider />

      <p className="text-sm text-muted-foreground">今やるべきこと</p>

      <Card className="w-full" {...swipeHandlers}>
        <CardHeader className="text-center">
          <div className="mb-2 flex justify-center gap-2">
            <Badge variant="outline">優先度 {currentTask.priority}</Badge>
            <Badge variant="secondary">
              エネルギー {currentTask.energyRequired}
            </Badge>
            {isOverdue && <Badge variant="destructive">期限超過</Badge>}
          </div>
          <CardTitle className="text-2xl">{currentTask.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          {currentTask.description && (
            <p className="text-muted-foreground">{currentTask.description}</p>
          )}
          <div className="flex flex-wrap justify-center gap-3 text-sm text-muted-foreground">
            {currentTask.estimatedMinutes && (
              <span>{currentTask.estimatedMinutes}分</span>
            )}
            {formattedDueDate && (
              <span className={isOverdue ? 'font-medium text-red-500' : ''}>
                締切: {formattedDueDate}
              </span>
            )}
          </div>
          <div className="flex gap-2 pt-2">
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
            <Button
              size="lg"
              variant="ghost"
              onClick={handleLater}
              disabled={updateTask.isPending}
            >
              あとで
            </Button>
          </div>
        </CardContent>
      </Card>

      {completedCount > 0 && (
        <p className="text-sm text-muted-foreground">
          今日 {completedCount} 件完了
        </p>
      )}
    </div>
  )
}
