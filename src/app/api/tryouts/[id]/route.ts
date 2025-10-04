import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  let id: bigint
  try { id = BigInt(params.id) } catch { return NextResponse.json({ error: 'Invalid id' }, { status: 400 }) }
  const t = await prisma.tryout.findUnique({ where: { id }, include: { sets: true } })
  if (!t) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({
    id: t.id.toString(), title: t.title, durationMinutes: t.durationMinutes,
    sets: t.sets.map(s => ({ id: s.id.toString(), bankId: s.bankId.toString(), pickCount: s.pickCount }))
  })
}
