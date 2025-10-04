import type { ReactNode, SVGProps } from 'react'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { verifyJwt } from '@/lib/auth'
import { redirect } from 'next/navigation'
type IconProps = SVGProps<SVGSVGElement>

function IconDashboard(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="5" rx="2" />
      <rect x="13" y="10" width="8" height="11" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
    </svg>
  )
}

function IconLogout(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M15 17l5-5-5-5" />
      <path d="M20 12H9" />
      <path d="M12 19H7a2 2 0 01-2-2V7a2 2 0 012-2h5" />
    </svg>
  )
}

function IconUser(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 21v-1a5 5 0 015-5h6a5 5 0 015 5v1" />
    </svg>
  )
}

export default function UserLayout({ children }: { children: ReactNode }) {
  const token = cookies().get('token')?.value || ''
  const auth = token ? verifyJwt(token) : null
  if (!auth) redirect('/login')

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
        <div className="container mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link href="/" className="font-semibold">Tryout Pro</Link>
          <nav className="flex items-center gap-2">
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
              <IconDashboard className="h-4 w-4" /> Dashboard
            </Link>
            <form action="/api/auth/logout" method="post">
              <button className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
                <IconLogout className="h-4 w-4" /> Logout
              </button>
            </form>
            <div className="ml-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs text-gray-600">
              <IconUser className="h-3.5 w-3.5" /><span>{auth?.email}</span>
            </div>
          </nav>
        </div>
      </header>
      <main className="container mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  )
}
