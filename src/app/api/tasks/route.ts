import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createTaskSchema } from '@/lib/validators'
import { isDemoMode, getDemoTasks, addDemoTask } from '@/lib/demo'
import type { ApiResponse } from '@/types/api'
import type { Task } from '@/types/task'

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get('status')

  if (isDemoMode()) {
    return NextResponse.json<ApiResponse<Task[]>>({
      success: true,
      data: getDemoTasks(status ?? undefined),
    })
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

  let query = supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (status) {
    query = query.eq('status', status)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: error.message },
      { status: 500 },
    )
  }

  const tasks: Task[] = (data ?? []).map((row) => ({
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

  return NextResponse.json<ApiResponse<Task[]>>({ success: true, data: tasks })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createTaskSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: parsed.error.issues[0].message },
      { status: 400 },
    )
  }

  if (isDemoMode()) {
    const task = addDemoTask({
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      priority: parsed.data.priority,
      energyRequired: parsed.data.energyRequired,
      estimatedMinutes: parsed.data.estimatedMinutes ?? null,
      dueDate: parsed.data.dueDate ?? null,
    })
    return NextResponse.json<ApiResponse<Task>>(
      { success: true, data: task },
      { status: 201 },
    )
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
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      priority: parsed.data.priority,
      energy_required: parsed.data.energyRequired,
      estimated_minutes: parsed.data.estimatedMinutes ?? null,
      due_date: parsed.data.dueDate ?? null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json<ApiResponse<never>>(
      { success: false, error: error.message },
      { status: 500 },
    )
  }

  const task: Task = {
    id: data.id,
    userId: data.user_id,
    title: data.title,
    description: data.description,
    priority: data.priority,
    energyRequired: data.energy_required,
    estimatedMinutes: data.estimated_minutes,
    dueDate: data.due_date,
    status: data.status,
    createdAt: data.created_at,
  }

  return NextResponse.json<ApiResponse<Task>>(
    { success: true, data: task },
    { status: 201 },
  )
}
