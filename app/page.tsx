import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'

export default async function Home() {
  const supabase = createClient()

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      redirect('/login')
    }

    return <DashboardClient user={user} />
  } catch (e) {
    console.error('Home page crash:', e)
    redirect('/login')
  }
}