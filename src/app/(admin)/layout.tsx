import type { ReactNode, SVGProps } from 'react'
import Link from 'next/link'
import { cookies } from 'next/headers'
import { verifyJwt } from '@/lib/auth'
import { redirect } from 'next/navigation'
type IconProps = SVGProps<SVGSVGElement>

function IconGrid(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
    </svg>
  )
}

function IconBook(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M5 4h7a3 3 0 013 3v13c0-1.657-1.343-3-3-3H5v-13z" />
      <path d="M5 14h7a3 3 0 013 3" />
      <path d="M5 4a3 3 0 00-3 3v13a3 3 0 013-3" />
    </svg>
  )
}

function IconList(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M9 6h12" />
      <path d="M9 12h12" />
      <path d="M9 18h12" />
      <path d="M4 6h.01" />
      <path d="M4 12h.01" />
      <path d="M4 18h.01" />
    </svg>
  )
}

function IconUsers(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M16 21v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-1a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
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

export default function AdminLayout({ children }: { children: ReactNode }) {
  const token = cookies().get('token')?.value || ''
  const auth = token ? verifyJwt(token) : null
  if (!auth || auth.role !== 'admin') redirect('/login')

  return (
    <div className="min-h-screen grid grid-cols-[16rem_1fr] bg-neutral-50">
      <aside className="border-r bg-white">
        <div className="px-4 py-4 font-semibold">Admin · Tryout Pro</div>
        <nav className="px-2 space-y-1">
          <Link href="/admin" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-50">
            <IconGrid className="mr-2 inline-block h-4 w-4" /> Dashboard
          </Link>
          <Link href="/admin/banks" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-50">
            <IconBook className="mr-2 inline-block h-4 w-4" /> Bank Soal
          </Link>
          <Link href="/admin/tryouts" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-50">
            <IconList className="mr-2 inline-block h-4 w-4" /> Tryout
          </Link>
          <Link href="/admin/users" className="block rounded-md px-3 py-2 text-sm hover:bg-gray-50">
            <IconUsers className="mr-2 inline-block h-4 w-4" /> Users
          </Link>
        </nav>
        <form action="/api/auth/logout" method="post" className="px-2 mt-4">
          <button className="w-full rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
            <IconLogout className="mr-2 inline-block h-4 w-4" /> Logout
          </button>
        </form>
      </aside>
      <main className="p-6">{children}</main>
    </div>
  )
}
