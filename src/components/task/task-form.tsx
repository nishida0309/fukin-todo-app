'use client'

import { useState } from 'react'
import { useCreateTask } from '@/hooks/use-tasks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function TaskForm() {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState(3)
  const [energyRequired, setEnergyRequired] = useState(3)
  const [estimatedMinutes, setEstimatedMinutes] = useState('')
  const [dueDate, setDueDate] = useState('')

  const createTask = useCreateTask()

  function resetForm() {
    setTitle('')
    setDescription('')
    setPriority(3)
    setEnergyRequired(3)
    setEstimatedMinutes('')
    setDueDate('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    await createTask.mutateAsync({
      title,
      description: description || null,
      priority,
      energyRequired,
      estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    })

    resetForm()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="lg" className="w-full" />}>
        + タスクを追加
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>新しいタスク</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">タイトル *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例: レポートを書く"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">説明</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="詳細を入力..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>優先度: {priority}</Label>
            <Slider
              value={[priority]}
              onValueChange={(v) => setPriority(Array.isArray(v) ? v[0] : v)}
              min={1}
              max={5}
              step={1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1: 最高</span>
              <span>5: 最低</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>エネルギー消費: {energyRequired}</Label>
            <Slider
              value={[energyRequired]}
              onValueChange={(v) => setEnergyRequired(Array.isArray(v) ? v[0] : v)}
              min={1}
              max={5}
              step={1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1: 楽</span>
              <span>5: 重い</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimatedMinutes">予想時間（分）</Label>
            <Input
              id="estimatedMinutes"
              type="number"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              placeholder="例: 30"
              min={1}
              max={480}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">締切</Label>
            <Input
              id="dueDate"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createTask.isPending}
          >
            {createTask.isPending ? '追加中...' : 'タスクを追加'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
