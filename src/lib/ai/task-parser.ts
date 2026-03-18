import { getModel } from './gemini-client'

export interface ParsedTask {
  readonly title: string
  readonly description: string | null
  readonly dueDate: string | null
  readonly estimatedMinutes: number | null
  readonly location: string | null
  readonly priority: number | null
  readonly energyRequired: number | null
}

const PARSE_PROMPT = `あなたはタスク管理AIです。ユーザーの自然言語入力から以下の情報をJSON形式で抽出してください。

出力形式（JSON のみ、余計なテキストなし）:
{
  "title": "タスクのタイトル（簡潔に）",
  "description": "補足説明（あれば）",
  "dueDate": "ISO 8601形式の日時（例: 2026-03-18T19:00:00+09:00）、不明なら null",
  "estimatedMinutes": "所要時間（分）、不明なら null",
  "location": "場所（あれば）",
  "priority": "優先度 1-5（1が最高）、判断できない場合は null",
  "energyRequired": "エネルギー消費 1-5（1が楽）、判断できない場合は null"
}

注意:
- 今日の日付は {today} です
- 時刻は日本時間（JST, +09:00）で解釈してください
- 「今日」「明日」「来週」などの相対日付を適切に変換してください
- タイトルは動詞で始まる簡潔な形にしてください
- JSONのみ出力し、説明文は含めないでください`

export async function parseTaskFromText(
  input: string,
): Promise<ParsedTask> {
  const model = getModel()
  const today = new Date().toISOString().split('T')[0]
  const prompt = PARSE_PROMPT.replace('{today}', today)

  const result = await model.generateContent([
    { text: prompt },
    { text: `ユーザー入力: ${input}` },
  ])

  const responseText = result.response.text().trim()

  // JSON部分を抽出（```json ... ``` で囲まれている場合に対応）
  const jsonMatch = responseText.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    return {
      title: input,
      description: null,
      dueDate: null,
      estimatedMinutes: null,
      location: null,
      priority: null,
      energyRequired: null,
    }
  }

  try {
    const parsed = JSON.parse(jsonMatch[0])
    return {
      title: typeof parsed.title === 'string' ? parsed.title : input,
      description: typeof parsed.description === 'string' ? parsed.description : null,
      dueDate: typeof parsed.dueDate === 'string' ? parsed.dueDate : null,
      estimatedMinutes: typeof parsed.estimatedMinutes === 'number' ? parsed.estimatedMinutes : null,
      location: typeof parsed.location === 'string' ? parsed.location : null,
      priority: typeof parsed.priority === 'number' && parsed.priority >= 1 && parsed.priority <= 5 ? parsed.priority : null,
      energyRequired: typeof parsed.energyRequired === 'number' && parsed.energyRequired >= 1 && parsed.energyRequired <= 5 ? parsed.energyRequired : null,
    }
  } catch {
    return {
      title: input,
      description: null,
      dueDate: null,
      estimatedMinutes: null,
      location: null,
      priority: null,
      energyRequired: null,
    }
  }
}
