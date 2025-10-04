import { comparePassword, signJwt } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()
  if (!email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  const user = await prisma.user.findUnique({ where: { email }, include: { roles: { include: { role: true } } } })
  if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  const ok = await comparePassword(password, user.passwordHash)
  if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  const isAdmin = user.roles.some(r => r.role.name === 'admin')
  const token = signJwt({ sub: String(user.id), email: user.email, role: isAdmin ? 'admin' : 'user' })
  const res = NextResponse.json({ userId: user.id.toString(), role: isAdmin ? 'admin' : 'user', token })
  res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 })
  return res
}
