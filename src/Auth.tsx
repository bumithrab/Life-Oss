import { useState, type FormEvent } from 'react'
import { supabase } from './lib'

type Mode = 'login' | 'signup' | 'forgot' | 'reset'
const labels = { login: 'Log in', signup: 'Create account', forgot: 'Send reset link', reset: 'Save new password' }

export default function Auth({ reset, onDone }: { reset?: boolean; onDone?: () => void }) {
  const [mode, setMode] = useState<Mode>(reset ? 'reset' : 'login')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true); setMessage('')
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')), password = String(f.get('password')), name = String(f.get('name'))
    const { error } =
      mode === 'login' ? await supabase.auth.signInWithPassword({ email, password })
      : mode === 'signup' ? await supabase.auth.signUp({ email, password, options: { data: { display_name: name } } })
      : mode === 'forgot' ? await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin })
      : await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) return setMessage(error.message)
    if (mode === 'reset') onDone?.()
    if (mode === 'signup' || mode === 'forgot') setMessage('Check your email to continue.')
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-3xl font-bold">Life OS 2027</h1>
      <p className="mt-1 mb-6 text-slate-500">Your routine, one day at a time.</p>
      <form onSubmit={submit} className="card space-y-3">
        {mode === 'signup' && <input className="input" name="name" placeholder="Display name" required />}
        {mode !== 'reset' && <input className="input" name="email" type="email" placeholder="Email" required />}
        {mode !== 'forgot' && <input className="input" name="password" type="password" placeholder="Password" minLength={8} required />}
        <button className="btn w-full" disabled={busy}>{labels[mode]}</button>
        {message && <p role="status" className="text-sm">{message}</p>}
      </form>
      {mode !== 'reset' && (
        <div className="mt-4 flex justify-between">
          <button className="link" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
            {mode === 'signup' ? 'I have an account' : 'Create account'}
          </button>
          <button className="link" onClick={() => setMode('forgot')}>Forgot password?</button>
        </div>
      )}
    </main>
  )
}
