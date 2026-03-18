import { describe, it, expect } from 'vitest'
import { createTaskSchema, updateTaskSchema, updateProfileSchema } from '@/lib/validators'

describe('createTaskSchema', () => {
  it('最小限の入力を受け付ける', () => {
    const result = createTaskSchema.safeParse({ title: 'テストタスク' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.title).toBe('テストタスク')
      expect(result.data.priority).toBe(3)
      expect(result.data.energyRequired).toBe(3)
    }
  })

  it('全フィールドを含む入力を受け付ける', () => {
    const result = createTaskSchema.safeParse({
      title: 'フルタスク',
      description: '詳細な説明',
      priority: 1,
      energyRequired: 5,
      estimatedMinutes: 60,
      dueDate: '2026-03-20T10:00:00Z',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.priority).toBe(1)
      expect(result.data.energyRequired).toBe(5)
      expect(result.data.estimatedMinutes).toBe(60)
    }
  })

  it('空のタイトルを拒否する', () => {
    const result = createTaskSchema.safeParse({ title: '' })
    expect(result.success).toBe(false)
  })

  it('201文字以上のタイトルを拒否する', () => {
    const result = createTaskSchema.safeParse({ title: 'あ'.repeat(201) })
    expect(result.success).toBe(false)
  })

  it('priority 範囲外の値を拒否する (0)', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', priority: 0 })
    expect(result.success).toBe(false)
  })

  it('priority 範囲外の値を拒否する (6)', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', priority: 6 })
    expect(result.success).toBe(false)
  })

  it('energyRequired 範囲外の値を拒否する', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', energyRequired: 0 })
    expect(result.success).toBe(false)
  })

  it('estimatedMinutes が0以下を拒否する', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', estimatedMinutes: 0 })
    expect(result.success).toBe(false)
  })

  it('estimatedMinutes が481以上を拒否する', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', estimatedMinutes: 481 })
    expect(result.success).toBe(false)
  })

  it('null の description を受け付ける', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', description: null })
    expect(result.success).toBe(true)
  })

  it('null の dueDate を受け付ける', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', dueDate: null })
    expect(result.success).toBe(true)
  })

  it('不正な日付形式を拒否する', () => {
    const result = createTaskSchema.safeParse({ title: 'テスト', dueDate: 'not-a-date' })
    expect(result.success).toBe(false)
  })
})

describe('updateTaskSchema', () => {
  it('空のオブジェクトを受け付ける', () => {
    const result = updateTaskSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('status の変更を受け付ける', () => {
    const result = updateTaskSchema.safeParse({ status: 'done' })
    expect(result.success).toBe(true)
  })

  it('不正な status を拒否する', () => {
    const result = updateTaskSchema.safeParse({ status: 'invalid' })
    expect(result.success).toBe(false)
  })

  it('タイトルの更新を受け付ける', () => {
    const result = updateTaskSchema.safeParse({ title: '更新されたタイトル' })
    expect(result.success).toBe(true)
  })
})

describe('updateProfileSchema', () => {
  it('空のオブジェクトを受け付ける', () => {
    const result = updateProfileSchema.safeParse({})
    expect(result.success).toBe(true)
  })

  it('エネルギーレベルの更新を受け付ける', () => {
    const result = updateProfileSchema.safeParse({ currentEnergyLevel: 4 })
    expect(result.success).toBe(true)
  })

  it('範囲外のエネルギーレベルを拒否する', () => {
    const result = updateProfileSchema.safeParse({ currentEnergyLevel: 6 })
    expect(result.success).toBe(false)
  })

  it('正しい時刻形式を受け付ける', () => {
    const result = updateProfileSchema.safeParse({
      workStartTime: '09:00',
      workEndTime: '18:00',
    })
    expect(result.success).toBe(true)
  })

  it('不正な時刻形式を拒否する', () => {
    const result = updateProfileSchema.safeParse({ workStartTime: '9am' })
    expect(result.success).toBe(false)
  })
})
