import { verifyJwt } from '@/lib/auth'
import { prisma } from '@/lib/db'
import type { $Enums, Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const tryouts = await prisma.tryout.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      title: true,
      durationMinutes: true,
      description: true,
    },
    orderBy: { id: 'desc' },
  })

  return NextResponse.json(tryouts.map(t => ({
    id: t.id.toString(),
    title: t.title,
    durationMinutes: t.durationMinutes,
    description: t.description,
  })))
}

export async function POST(req: NextRequest) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth || auth.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()

  // Ambil array sets jika ada
  const rawSets = Array.isArray(body?.sets?.create) ? (body.sets.create as any[]) : []

  // Map ter-tipkan (hindari .reduce<...> generic di value any)
  const setsData: Prisma.TryoutSetCreateManyTryoutInput[] = rawSets
    .filter((s) => s && s.bankId !== undefined && s.bankId !== null)
    .map((s) => ({
      bankId: BigInt(s.bankId),
      pickCount: Number(s.pickCount ?? 0),
      pickStrategy: ((s.pickStrategy ?? 'RANDOM') as string).toUpperCase() as $Enums.PickStrategy,
    }))

  const data: Prisma.TryoutUncheckedCreateInput = {
    title: body.title || 'Tryout Baru',
    description: body.description || null,
    durationMinutes: body.durationMinutes || 45,
    isPublished: body.isPublished ?? true,
    ...(setsData.length > 0 ? { sets: { createMany: { data: setsData } } } : {}),
  }

  const t = await prisma.tryout.create({ data })
  return NextResponse.json({ id: Number(t.id) }, { status: 201 })
}
