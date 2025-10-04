import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { hashPassword, signJwt } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const { name, email, password } = await req.json()
  if (!name || !email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  const exists = await prisma.user.findUnique({ where: { email } })
  if (exists) return NextResponse.json({ error: 'Email exists' }, { status: 409 })
  const user = await prisma.user.create({ data: { name, email, passwordHash: await hashPassword(password) } })
  const role = await prisma.role.upsert({ where: { name: 'user' }, update: {}, create: { name: 'user' } })
  await prisma.userRole.create({ data: { userId: user.id, roleId: role.id } })
  const token = signJwt({ sub: String(user.id), email: user.email, role: 'user' })
  const res = NextResponse.json({ userId: user.id.toString(), role: 'user' })
  res.cookies.set('token', token, { httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.NODE_ENV === 'production', maxAge: 7*24*60*60 })
  return res
}
