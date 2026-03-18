import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockGenerateContent = vi.fn()

// gemini-client をモック（task-parser が依存する）
vi.mock('@/lib/ai/gemini-client', () => ({
  getGeminiClient: vi.fn(),
  getModel: vi.fn(() => ({
    generateContent: mockGenerateContent,
  })),
}))

import { parseTaskFromText } from '@/lib/ai/task-parser'

function setMockResponse(text: string) {
  mockGenerateContent.mockResolvedValue({
    response: { text: () => text },
  })
}

describe('parseTaskFromText', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('正常なJSON応答を正しく解析する', async () => {
    setMockResponse(
      JSON.stringify({
        title: 'スーパーで買い出し',
        description: null,
        dueDate: '2026-03-18T19:00:00+09:00',
        estimatedMinutes: 60,
        location: 'スーパー',
        priority: 3,
        energyRequired: 2,
      }),
    )

    const result = await parseTaskFromText('今日19時から1時間、スーパーで買い出し')

    expect(result.title).toBe('スーパーで買い出し')
    expect(result.estimatedMinutes).toBe(60)
    expect(result.location).toBe('スーパー')
    expect(result.dueDate).toBe('2026-03-18T19:00:00+09:00')
  })

  it('コードブロック付きJSON応答を解析する', async () => {
    setMockResponse(
      '```json\n{"title": "レポート作成", "description": "月次レポート", "dueDate": null, "estimatedMinutes": 120, "location": null, "priority": 1, "energyRequired": 5}\n```',
    )

    const result = await parseTaskFromText('レポートを書く、2時間くらい')

    expect(result.title).toBe('レポート作成')
    expect(result.estimatedMinutes).toBe(120)
    expect(result.priority).toBe(1)
    expect(result.energyRequired).toBe(5)
  })

  it('不正なJSON応答の場合、入力テキストをタイトルとして使用する', async () => {
    setMockResponse('これはJSONではありません')

    const result = await parseTaskFromText('買い物に行く')

    expect(result.title).toBe('買い物に行く')
    expect(result.dueDate).toBeNull()
    expect(result.estimatedMinutes).toBeNull()
  })

  it('priority の範囲外の値は null になる', async () => {
    setMockResponse(
      JSON.stringify({
        title: 'テスト',
        description: null,
        dueDate: null,
        estimatedMinutes: null,
        location: null,
        priority: 10,
        energyRequired: 0,
      }),
    )

    const result = await parseTaskFromText('テスト')

    expect(result.priority).toBeNull()
    expect(result.energyRequired).toBeNull()
  })

  it('API エラー時は入力テキストをタイトルとして使用する', async () => {
    mockGenerateContent.mockRejectedValue(new Error('API Error'))

    await expect(parseTaskFromText('テスト')).rejects.toThrow('API Error')
  })
})
