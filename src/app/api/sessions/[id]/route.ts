import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyJwt } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let id: bigint
  try { id = BigInt(params.id) } catch { return NextResponse.json({ error: 'Invalid session id' }, { status: 400 }) }
  const s = await prisma.examSession.findUnique({ where: { id }, include: { tryout: true } })
  if (!s) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (String(s.userId) !== String(auth.sub) && auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const deadline = new Date(s.startedAt.getTime() + s.tryout.durationMinutes * 60 * 1000)
  if (s.status === 'ONGOING' && new Date() > deadline) {
    await prisma.examSession.update({ where: { id }, data: { status: 'EXPIRED', finishedAt: s.finishedAt ?? new Date() } })
    return NextResponse.json({ error: 'Session has expired' }, { status: 409 })
  }
  return NextResponse.json({ id: s.id.toString(), tryoutId: s.tryoutId.toString(), startedAt: s.startedAt, deadline, now: new Date() })
}
