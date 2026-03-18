import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/header'
import { BottomNav } from '@/components/layout/bottom-nav'
import { QueryProvider } from '@/components/providers/query-provider'

function isPlaceholderConfig() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isPlaceholderConfig()) {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect('/login')
    }
  }

  return (
    <QueryProvider>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pb-16">{children}</main>
        <BottomNav />
      </div>
    </QueryProvider>
  )
}
