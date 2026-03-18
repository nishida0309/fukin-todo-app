import type { Task } from '@/types/task'

const HOURS_MS = 1000 * 60 * 60

/**
 * 締切までの残り時間に基づく緊急度を計算（0-10）
 * 締切なし: 5, 期限切れ: 10, 遠い未来: 0に近づく
 */
export function calculateUrgency(dueDate: string | null): number {
  if (dueDate === null) return 5

  const now = Date.now()
  const due = new Date(dueDate).getTime()
  const hoursRemaining = (due - now) / HOURS_MS

  if (hoursRemaining <= 0) return 10
  if (hoursRemaining <= 1) return 9 + (1 - hoursRemaining)
  if (hoursRemaining <= 24) return 6 + (3 * (1 - hoursRemaining / 24))
  if (hoursRemaining <= 72) return 4 + (2 * (1 - (hoursRemaining - 24) / 48))
  if (hoursRemaining <= 168) return 2 + (2 * (1 - (hoursRemaining - 72) / 96))

  return Math.max(0, 2 - (hoursRemaining - 168) / 168)
}

/**
 * priority (1-5) を重要度 (0-10) にマッピング
 * 1=最高→10, 5=最低→0
 */
export function calculateImportance(priority: number): number {
  return (5 - priority) * 2.5
}

/**
 * Score = (Urgency × 0.5) + (Importance × 0.3) - (EnergyRequired × 0.2)
 * ユーザーのエネルギーが低い場合、重いタスクへのペナルティが増大する
 */
export function calculateScore(task: Task, userEnergy: number): number {
  const urgency = calculateUrgency(task.dueDate)
  const importance = calculateImportance(task.priority)

  // エネルギーペナルティ: ユーザーのエネルギーが低い時に重いタスクのペナルティ増大
  // userEnergy 1→倍率2.0, userEnergy 3→倍率1.0, userEnergy 5→倍率0.5
  const energyPenaltyMultiplier = 1 + (3 - userEnergy) * 0.25
  const energyPenalty = task.energyRequired * 0.2 * energyPenaltyMultiplier

  return urgency * 0.5 + importance * 0.3 - energyPenalty
}

/**
 * タスクをスコア降順でソート（イミュータブル）
 */
export function sortTasksByScore(
  tasks: readonly Task[],
  userEnergy: number,
): Task[] {
  return [...tasks].sort(
    (a, b) => calculateScore(b, userEnergy) - calculateScore(a, userEnergy),
  )
}
