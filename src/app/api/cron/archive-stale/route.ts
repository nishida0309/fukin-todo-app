import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/**
 * 3日間 todo のまま、かつ priority >= 4 のタスクを archived に自動移動
 * Vercel Cron で日次実行: vercel.json に設定
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // サービスロールキーでRLSをバイパス
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )

  const threeDaysAgo = new Date(
    Date.now() - 3 * 24 * 60 * 60 * 1000,
  ).toISOString()

  const { data, error } = await supabase
    .from('tasks')
    .update({ status: 'archived' })
    .eq('status', 'todo')
    .gte('priority', 4)
    .lt('created_at', threeDaysAgo)
    .select('id')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    archivedCount: data?.length ?? 0,
  })
}
