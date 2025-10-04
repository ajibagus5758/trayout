'use client'
import { useEffect, useState } from 'react'

async function api(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {})
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const res = await fetch(path, { ...init, headers })
  const data = await res.json().catch(()=>({}))
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`)
  return data
}

type Tryout = { id: string; title: string; durationMinutes: number }

export default function Dashboard() {
  const [tryouts, setTryouts] = useState<Tryout[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string|null>(null)

  useEffect(() => { (async () => {
    try { setTryouts(await api('/api/tryouts')) }
    catch (e:any) { setError(e.message) }
    finally { setLoading(false) }
  })() }, [])

  async function start(tid: string) {
    try {
      const s = await api('/api/sessions', { method: 'POST', body: JSON.stringify({ tryoutId: tid }) })
      window.location.href = `/exam/${s.id}`
    } catch(e:any) { alert(e.message) }
  }

  if (loading) return <div>Memuat tryout…</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="grid gap-3 md:grid-cols-2">
        {tryouts.map(t => (
          <div className="rounded-lg border bg-white p-4 shadow-sm" key={t.id}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{t.title}</div>
                <div className="text-xs text-gray-500">Durasi {t.durationMinutes} menit</div>
              </div>
              <button className="inline-flex items-center justify-center rounded-md border bg-black px-3 py-2 text-sm text-white hover:bg-gray-900" onClick={()=>start(t.id)}>
                Mulai
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
