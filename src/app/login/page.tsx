'use client'
import { useState } from 'react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string| null>(null)

  async function login(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      const data = await res.json().catch(()=>({}))
      if (!res.ok) throw new Error(data?.error || 'Login gagal')
      window.location.href = '/dashboard'
    } catch (err:any) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-sm">
      <h1 className="text-xl font-semibold mb-4">Login</h1>
      <form onSubmit={login} className="space-y-3">
        <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button className="btn btn-primary w-full" disabled={loading}>{loading ? 'Masuk...' : 'Masuk'}</button>
      </form>
    </div>
  )
}
