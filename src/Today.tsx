import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, dayKey, type Habit } from './lib'

const starter = ['Wake up', 'Prayer', 'Bible reading', 'Brush teeth', 'Bath', 'Get ready for college', 'Skincare', 'Eat breakfast', 'Pack lunch', 'Carry water bottle']
const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d })

export default function Today({ session }: { session: Session }) {
  const [habits, setHabits] = useState<Habit[]>([])
  const [logs, setLogs] = useState<{ habit_id: string; day: string }[]>([])
  const [minimum, setMinimum] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const today = dayKey()

  const load = useCallback(async () => {
    const [h, l] = await Promise.all([
      supabase.from('habits').select('id,title,essential').order('created_at').order('id'),
      supabase.from('habit_logs').select('habit_id,day').gte('day', dayKey(week[0])),
    ])
    setError(h.error?.message ?? l.error?.message ?? '')
    setHabits(h.data ?? []); setLogs(l.data ?? []); setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  async function save(request: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await request
    await load()
    if (error) setError(error.message)
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const title = String(new FormData(form).get('title')).trim()
    if (title) save(supabase.from('habits').insert({ title }))
    form.reset()
  }
  // Insert one at a time so the routine keeps its order.
  async function addStarter() {
    setLoading(true)
    for (const title of starter) await supabase.from('habits').insert({ title })
    load()
  }

  const done = new Set(logs.filter(l => l.day === today).map(l => l.habit_id))
  const shown = minimum ? habits.filter(h => h.essential) : habits
  const count = shown.filter(h => done.has(h.id)).length
  const percent = shown.length ? Math.round((count / shown.length) * 100) : 0

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-8">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Hello, {session.user.user_metadata.display_name || 'there'}</h1>
          <p className="text-slate-500">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <button className="link" onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>
      {error && <p role="alert" className="card text-red-600">{error}</p>}

      <section className="card">
        <div className="flex justify-between"><h2 className="font-semibold">Today</h2><span>{count} of {shown.length} done</span></div>
        <progress className="mt-3 w-full accent-indigo-600" max={100} value={percent} />
        <label className="mt-2 flex gap-2 text-sm">
          <input type="checkbox" checked={minimum} onChange={e => setMinimum(e.target.checked)} />
          Minimum routine (only starred habits)
        </label>
      </section>

      <section className="card space-y-2">
        {loading ? <p>Loading habits…</p> : shown.map(h => (
          <div key={h.id} className="flex items-center gap-3">
            <label className="flex flex-1 items-center gap-3 py-1">
              <input type="checkbox" className="size-5" checked={done.has(h.id)} onChange={() => save(done.has(h.id)
                ? supabase.from('habit_logs').delete().match({ habit_id: h.id, day: today })
                : supabase.from('habit_logs').insert({ habit_id: h.id, day: today }))} />
              {h.title}
            </label>
            <button aria-label={`Essential: ${h.title}`} aria-pressed={h.essential} className="text-xl text-indigo-600"
              onClick={() => save(supabase.from('habits').update({ essential: !h.essential }).eq('id', h.id))}>{h.essential ? '★' : '☆'}</button>
            <button className="link" onClick={() => window.confirm(`Delete "${h.title}" and its history?`) && save(supabase.from('habits').delete().eq('id', h.id))}>Delete</button>
          </div>
        ))}
        {!loading && !shown.length && <p className="text-slate-500">{minimum ? 'Turn off minimum routine and star a few habits.' : 'Add your first habit below.'}</p>}
        {!loading && !habits.length && <button className="link" onClick={addStarter}>Use the 10-step morning routine</button>}
        <form onSubmit={add} className="flex gap-2 pt-2">
          <input className="input" name="title" placeholder="New habit" maxLength={80} required />
          <button className="btn">Add</button>
        </form>
      </section>

      <section className="card">
        <h2 className="mb-3 font-semibold">Last 7 days</h2>
        <div className="flex h-28 items-end gap-2">
          {week.map(d => {
            const n = logs.filter(l => l.day === dayKey(d)).length
            return (
              <div key={dayKey(d)} className="flex h-full flex-1 flex-col items-center justify-end text-xs">
                <span>{n}</span>
                <div className="w-full rounded bg-indigo-400" style={{ height: `${habits.length ? (n / habits.length) * 70 : 0}%` }} />
                <span>{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
              </div>
            )
          })}
        </div>
      </section>
    </main>
  )
}
