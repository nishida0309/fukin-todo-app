'use client'

import { useState } from 'react'
import { TaskForm } from '@/components/task/task-form'
import { TaskList } from '@/components/task/task-list'
import { NaturalInput } from '@/components/task/natural-input'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export default function TasksPage() {
  const [inputMode, setInputMode] = useState<'natural' | 'manual'>('natural')

  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <div className="flex items-center gap-2">
        <Button
          variant={inputMode === 'natural' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setInputMode('natural')}
        >
          AI入力
        </Button>
        <Button
          variant={inputMode === 'manual' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setInputMode('manual')}
        >
          手動入力
        </Button>
      </div>

      {inputMode === 'natural' ? <NaturalInput /> : <TaskForm />}

      <Separator />

      <TaskList status="todo" />
    </div>
  )
}
