import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateTaskSchema } from '@/lib/validators'
import { isDemoMode, getDemoTask, updateDemoTask, deleteDemoTask } from '@/lib/demo'
import type { ApiResponse } from '@/types/api'
import type { Task } from '@/types/task'

function toTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    title: row.title as string,
    description: row.description as string | null,
    priority: row.priority as number,
    energyRequired: row.energy_required as number,
    estimatedMinutes: row.estimated_minutes as number | null,
    dueDate: row.due_date as string | null,
    status: row.status as Task['status'],
    createdAt: row.created_at as string,
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  if (isDemoMode()) {
    const task = getDemoTask(id)
    if (!task) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'タスクが見つかりません' },
        { status: 404 },
      )
    }
    return NextResponse.json<ApiResponse<Task>>({ success: true, data: task })
  }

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

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !data) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'タスクが見つかりません' },
      { status: 404 },
    )
  }

  return NextResponse.json<ApiResponse<Task>>({
    success: true,
    data: toTask(data),
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const body = await request.json()
  const parsed = updateTaskSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: parsed.error.issues[0].message },
      { status: 400 },
    )
  }

  if (isDemoMode()) {
    const updated = updateDemoTask(id, parsed.data)
    if (!updated) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: 'タスクが見つかりません' },
        { status: 404 },
      )
    }
    return NextResponse.json<ApiResponse<Task>>({ success: true, data: updated })
  }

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

  const updateData: Record<string, unknown> = {}
  if (parsed.data.title !== undefined) updateData.title = parsed.data.title
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description
  if (parsed.data.priority !== undefined) updateData.priority = parsed.data.priority
  if (parsed.data.energyRequired !== undefined) updateData.energy_required = parsed.data.energyRequired
  if (parsed.data.estimatedMinutes !== undefined) updateData.estimated_minutes = parsed.data.estimatedMinutes
  if (parsed.data.dueDate !== undefined) updateData.due_date = parsed.data.dueDate
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status

  const { data, error } = await supabase
    .from('tasks')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error || !data) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'タスクの更新に失敗しました' },
      { status: 500 },
    )
  }

  return NextResponse.json<ApiResponse<Task>>({
    success: true,
    data: toTask(data),
  })
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  if (isDemoMode()) {
    deleteDemoTask(id)
    return NextResponse.json<ApiResponse<null>>({ success: true, data: null })
  }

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

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: 'タスクの削除に失敗しました' },
      { status: 500 },
    )
  }

  return NextResponse.json<ApiResponse<null>>({ success: true, data: null })
}
