import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { parseTaskFromText } from '@/lib/ai/task-parser'
import type { ApiResponse } from '@/types/api'
import type { ParsedTask } from '@/lib/ai/task-parser'

export async function POST(request: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: '認証が必要です' },
      { status: 401 },
    )
  }

  const body = await request.json()
  const input = body.text

  if (!input || typeof input !== 'string' || input.trim().length === 0) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'テキストを入力してください' },
      { status: 400 },
    )
  }

  try {
    const parsed = await parseTaskFromText(input.trim())
    return NextResponse.json<ApiResponse<ParsedTask>>({
      success: true,
      data: parsed,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'AI解析に失敗しました'

    // レートリミットの場合
    if (message.includes('429') || message.includes('quota')) {
      return NextResponse.json<ApiResponse<never>>(
        {
          success: false,
          error: 'AI APIのリクエスト上限に達しました。手動で入力してください。',
        },
        { status: 429 },
      )
    }

    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: message },
      { status: 500 },
    )
  }
}
