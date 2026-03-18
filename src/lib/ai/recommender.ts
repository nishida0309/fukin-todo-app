import { getModel } from './gemini-client'
import type { Task } from '@/types/task'

const RECOMMEND_PROMPT = `あなたはタスク優先度アドバイザーです。
ユーザーのタスクリスト、現在のエネルギーレベル、現在時刻を考慮して、
最も今やるべきタスクを1つ選び、その理由を日本語で簡潔に（1-2文で）説明してください。

出力形式（JSONのみ）:
{
  "taskId": "選んだタスクのID",
  "reason": "なぜ今このタスクをやるべきかの理由"
}

判断基準:
- 締切が近いタスクを優先
- ユーザーのエネルギーに合ったタスクを提案
- エネルギーが低い時は軽いタスクを、高い時は重要なタスクを優先`

export interface Recommendation {
  readonly taskId: string
  readonly reason: string
}

export async function getRecommendation(
  tasks: readonly Task[],
  userEnergy: number,
): Promise<Recommendation | null> {
  if (tasks.length === 0) return null

  const model = getModel()
  const now = new Date().toISOString()

  const taskSummary = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    priority: t.priority,
    energyRequired: t.energyRequired,
    dueDate: t.dueDate,
    estimatedMinutes: t.estimatedMinutes,
  }))

  const result = await model.generateContent([
    { text: RECOMMEND_PROMPT },
    {
      text: `現在時刻: ${now}\nエネルギーレベル: ${userEnergy}/5\nタスク一覧: ${JSON.stringify(taskSummary)}`,
    },
  ])

  const responseText = result.response.text().trim()
  const jsonMatch = responseText.match(/\{[\s\S]*\}/)

  if (!jsonMatch) return null

  try {
    const parsed = JSON.parse(jsonMatch[0])
    const validTask = tasks.find((t) => t.id === parsed.taskId)
    if (!validTask) return null

    return {
      taskId: parsed.taskId,
      reason: typeof parsed.reason === 'string' ? parsed.reason : '',
    }
  } catch {
    return null
  }
}
