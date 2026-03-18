import type { Task } from '@/types/task'
import { randomUUID } from 'crypto'

export function isDemoMode() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')
}

// インメモリのデモデータ（サーバー再起動でリセット）
let demoTasks: Task[] = [
  {
    id: '1',
    userId: 'demo',
    title: 'プレゼン資料の作成',
    description: '来週の会議用スライドを準備する',
    priority: 1,
    energyRequired: 5,
    estimatedMinutes: 120,
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    userId: 'demo',
    title: 'スーパーで買い出し',
    description: '牛乳、卵、パンを買う',
    priority: 3,
    energyRequired: 2,
    estimatedMinutes: 30,
    dueDate: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    userId: 'demo',
    title: 'ジョギング 30分',
    description: null,
    priority: 4,
    energyRequired: 4,
    estimatedMinutes: 30,
    dueDate: null,
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    userId: 'demo',
    title: 'メール返信',
    description: '田中さんへの返信',
    priority: 2,
    energyRequired: 1,
    estimatedMinutes: 10,
    dueDate: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
]

export function getDemoTasks(status?: string): Task[] {
  if (status) {
    return demoTasks.filter((t) => t.status === status)
  }
  return [...demoTasks]
}

export function getDemoTask(id: string): Task | undefined {
  return demoTasks.find((t) => t.id === id)
}

export function addDemoTask(input: Omit<Task, 'id' | 'userId' | 'createdAt' | 'status'>): Task {
  const task: Task = {
    ...input,
    id: randomUUID(),
    userId: 'demo',
    status: 'todo',
    createdAt: new Date().toISOString(),
  }
  demoTasks = [task, ...demoTasks]
  return task
}

export function updateDemoTask(id: string, updates: Partial<Task>): Task | null {
  const index = demoTasks.findIndex((t) => t.id === id)
  if (index === -1) return null
  const updated = { ...demoTasks[index], ...updates }
  demoTasks = demoTasks.map((t) => (t.id === id ? updated : t))
  return updated
}

export function deleteDemoTask(id: string): boolean {
  const len = demoTasks.length
  demoTasks = demoTasks.filter((t) => t.id !== id)
  return demoTasks.length < len
}
