'use client'

import { TaskList } from '@/components/task/task-list'

export default function PendingPage() {
  return (
    <div className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <h2 className="text-xl font-bold">ペンディングタスク</h2>
      <p className="text-sm text-muted-foreground">
        3日以上手付かずでアーカイブされたタスク
      </p>
      <TaskList status="archived" />
    </div>
  )
}
