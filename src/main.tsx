import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib'
import Auth from './Auth'
import Today from './Today'
import './index.css'

function App() {
  const [session, setSession] = useState<Session | null>()
  const [recovering, setRecovering] = useState(false)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      setSession(s)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <p className="p-8">Loading…</p>
  if (recovering) return <Auth reset onDone={() => setRecovering(false)} />
  return session ? <Today key={session.user.id} session={session} /> : <Auth />
}
createRoot(document.getElementById('root')!).render(<App />)
