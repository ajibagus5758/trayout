import './globals.css'
import type { ReactNode } from 'react'
import Link from 'next/link'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <header className="border-b bg-white/70 backdrop-blur">
          <div className="container py-3 flex items-center justify-between">
            <Link href="/" className="font-semibold">Tryout Pro</Link>
            <nav className="space-x-3 text-sm">
              <a className="btn" href="/login">Login</a>
              <a className="btn" href="/dashboard">Dashboard</a>
              <a className="btn" href="/admin">Admin</a>
            </nav>
          </div>
        </header>
        <main className="container py-6">{children}</main>
      </body>
    </html>
  )
}
