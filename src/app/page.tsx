import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  // デモモード: Supabase未接続時はフォーカスページへ
  if (process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')) {
    redirect('/focus')
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/focus')
  } else {
    redirect('/login')
  }
}
