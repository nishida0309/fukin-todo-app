import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getRecommendation } from '@/lib/ai/recommender'
import type { ApiResponse } from '@/types/api'
import type { Recommendation } from '@/lib/ai/recommender'
import type { Task } from '@/types/task'

export async function GET() {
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

  const [tasksResult, profileResult] = await Promise.all([
    supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'todo'),
    supabase
      .from('profiles')
      .select('current_energy_level')
      .eq('id', user.id)
      .single(),
  ])

  if (tasksResult.error) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: tasksResult.error.message },
      { status: 500 },
    )
  }

  const tasks: Task[] = (tasksResult.data ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    energyRequired: row.energy_required,
    estimatedMinutes: row.estimated_minutes,
    dueDate: row.due_date,
    status: row.status,
    createdAt: row.created_at,
  }))

  const energy = profileResult.data?.current_energy_level ?? 3

  try {
    const recommendation = await getRecommendation(tasks, energy)
    return NextResponse.json<ApiResponse<Recommendation | null>>({
      success: true,
      data: recommendation,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'AIレコメンドに失敗しました'
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: message },
      { status: 500 },
    )
  }
}
