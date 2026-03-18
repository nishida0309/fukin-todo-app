import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  calculateUrgency,
  calculateImportance,
  calculateScore,
  sortTasksByScore,
} from '@/lib/scoring'
import type { Task } from '@/types/task'

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'test-id',
    userId: 'user-id',
    title: 'テストタスク',
    description: null,
    priority: 3,
    energyRequired: 3,
    estimatedMinutes: null,
    dueDate: null,
    status: 'todo',
    createdAt: '2026-03-18T00:00:00Z',
    ...overrides,
  }
}

describe('calculateUrgency', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-18T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('締切なしの場合は中程度の値を返す', () => {
    const result = calculateUrgency(null)
    expect(result).toBe(5)
  })

  it('締切が過ぎている場合は最大値を返す', () => {
    const result = calculateUrgency('2026-03-17T00:00:00Z')
    expect(result).toBe(10)
  })

  it('締切が1時間以内の場合は高い値を返す', () => {
    const result = calculateUrgency('2026-03-18T12:30:00Z')
    expect(result).toBeGreaterThanOrEqual(9)
  })

  it('締切が1日後の場合は中〜高の値を返す', () => {
    const result = calculateUrgency('2026-03-19T12:00:00Z')
    expect(result).toBeGreaterThan(5)
    expect(result).toBeLessThan(9)
  })

  it('締切が7日以上先の場合は低い値を返す', () => {
    const result = calculateUrgency('2026-03-30T12:00:00Z')
    expect(result).toBeLessThan(3)
  })

  it('値は0〜10の範囲内', () => {
    const cases = [
      null,
      '2026-03-10T00:00:00Z',
      '2026-03-18T12:30:00Z',
      '2026-03-19T12:00:00Z',
      '2026-04-18T12:00:00Z',
    ]
    for (const dueDate of cases) {
      const result = calculateUrgency(dueDate)
      expect(result).toBeGreaterThanOrEqual(0)
      expect(result).toBeLessThanOrEqual(10)
    }
  })
})

describe('calculateImportance', () => {
  it('priority 1 (最高) は 10 を返す', () => {
    expect(calculateImportance(1)).toBe(10)
  })

  it('priority 3 (中) は 5 を返す', () => {
    expect(calculateImportance(3)).toBe(5)
  })

  it('priority 5 (最低) は 0 を返す', () => {
    expect(calculateImportance(5)).toBe(0)
  })

  it('priority 2 は 7.5 を返す', () => {
    expect(calculateImportance(2)).toBe(7.5)
  })

  it('priority 4 は 2.5 を返す', () => {
    expect(calculateImportance(4)).toBe(2.5)
  })
})

describe('calculateScore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-18T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Score = (Urgency × 0.5) + (Importance × 0.3) - (EnergyRequired × 0.2) の式に従う', () => {
    const task = createTask({ priority: 1, energyRequired: 1, dueDate: null })
    // Urgency=5 (null), Importance=10 (priority=1), Energy=1
    // Score = 5*0.5 + 10*0.3 - 1*0.2 = 2.5 + 3.0 - 0.2 = 5.3
    const score = calculateScore(task, 3)
    expect(score).toBeCloseTo(5.3, 1)
  })

  it('エネルギーが低い時、重いタスクのスコアが下がる', () => {
    const heavyTask = createTask({ priority: 1, energyRequired: 5 })
    const lightTask = createTask({ priority: 1, energyRequired: 1 })

    const heavyScore = calculateScore(heavyTask, 1) // ユーザーのエネルギーが低い
    const lightScore = calculateScore(lightTask, 1)

    expect(lightScore).toBeGreaterThan(heavyScore)
  })

  it('エネルギーが高い時、重いタスクへのペナルティが軽い', () => {
    const task = createTask({ priority: 3, energyRequired: 5 })

    const lowEnergyScore = calculateScore(task, 1)
    const highEnergyScore = calculateScore(task, 5)

    expect(highEnergyScore).toBeGreaterThan(lowEnergyScore)
  })

  it('締切が近いタスクのスコアが高い', () => {
    const urgentTask = createTask({
      priority: 3,
      dueDate: '2026-03-18T13:00:00Z',
    })
    const relaxedTask = createTask({
      priority: 3,
      dueDate: '2026-03-25T12:00:00Z',
    })

    const urgentScore = calculateScore(urgentTask, 3)
    const relaxedScore = calculateScore(relaxedTask, 3)

    expect(urgentScore).toBeGreaterThan(relaxedScore)
  })

  it('優先度が高いタスクのスコアが高い', () => {
    const highPriority = createTask({ priority: 1 })
    const lowPriority = createTask({ priority: 5 })

    const highScore = calculateScore(highPriority, 3)
    const lowScore = calculateScore(lowPriority, 3)

    expect(highScore).toBeGreaterThan(lowScore)
  })
})

describe('sortTasksByScore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-18T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('スコア降順でソートする', () => {
    const tasks = [
      createTask({ id: 'low', priority: 5, energyRequired: 5 }),
      createTask({ id: 'high', priority: 1, energyRequired: 1 }),
      createTask({ id: 'mid', priority: 3, energyRequired: 3 }),
    ]

    const sorted = sortTasksByScore(tasks, 3)
    expect(sorted[0].id).toBe('high')
    expect(sorted[2].id).toBe('low')
  })

  it('空配列を返す', () => {
    expect(sortTasksByScore([], 3)).toEqual([])
  })

  it('元の配列を変更しない（イミュータブル）', () => {
    const tasks = [
      createTask({ id: 'a', priority: 5 }),
      createTask({ id: 'b', priority: 1 }),
    ]
    const original = [...tasks]
    sortTasksByScore(tasks, 3)
    expect(tasks).toEqual(original)
  })
})
