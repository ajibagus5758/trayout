import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyJwt } from '@/lib/auth'

function shuffle(arr: any[]) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]] }
  return arr
}

export async function POST(req: NextRequest) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const rawTryoutId = body?.tryoutId
  if (rawTryoutId === undefined || rawTryoutId === null) {
    return NextResponse.json({ error: 'tryoutId is required' }, { status: 400 })
  }

  let tryoutId: bigint
  try {
    tryoutId = BigInt(rawTryoutId)
  } catch {
    return NextResponse.json({ error: 'Invalid tryoutId' }, { status: 400 })
  }

  const tryout = await prisma.tryout.findUnique({ where: { id: tryoutId }, include: { sets: true } })
  if (!tryout) return NextResponse.json({ error: 'Tryout not found' }, { status: 404 })

  if (!tryout.isPublished) {
    return NextResponse.json({ error: 'Tryout not available' }, { status: 403 })
  }

  const now = new Date()
  if (tryout.startAt && now < tryout.startAt) {
    return NextResponse.json({ error: 'Tryout not yet started' }, { status: 403 })
  }
  if (tryout.endAt && now > tryout.endAt) {
    return NextResponse.json({ error: 'Tryout has ended' }, { status: 403 })
  }

  const userId = BigInt(auth.sub)
  const activeSession = await prisma.examSession.findFirst({
    where: { userId, tryoutId, status: 'ONGOING' }
  })
  if (activeSession) {
    return NextResponse.json({ error: 'Active session already exists' }, { status: 409 })
  }

  const session = await prisma.examSession.create({ data: { userId, tryoutId } })

  let ids: bigint[] = []
  for (const s of tryout.sets) {
    const q = await prisma.question.findMany({ where: { bankId: s.bankId, isActive: true }, select: { id: true }, orderBy: { id: 'asc' }, take: 500 })
    let arr = q.map(x => x.id)
    if (s.pickCount && s.pickCount < arr.length) { shuffle(arr as any); arr = arr.slice(0, s.pickCount) }
    ids.push(...arr)
  }
  ids = Array.from(new Set(ids))
  if (tryout.shuffleQuestions) shuffle(ids as any)
  if (!ids.length) {
    await prisma.examSession.delete({ where: { id: session.id } })
    return NextResponse.json({ error: 'No questions available for this tryout' }, { status: 400 })
  }

  await prisma.sessionQuestion.createMany({ data: ids.map((qid, i) => ({ sessionId: session.id, questionId: qid, position: i+1 })) })

  const deadline = new Date(session.startedAt.getTime() + tryout.durationMinutes * 60 * 1000)
  return NextResponse.json({ id: session.id.toString(), startedAt: session.startedAt, deadline })
}
