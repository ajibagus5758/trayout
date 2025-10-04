import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyJwt } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let sessionId: bigint
  try {
    sessionId = BigInt(params.id)
  } catch {
    return NextResponse.json({ error: 'Invalid session id' }, { status: 400 })
  }

  const body = await req.json().catch(() => ({}))
  const { questionId, choiceId } = body
  if (questionId === undefined || choiceId === undefined) {
    return NextResponse.json({ error: 'questionId and choiceId are required' }, { status: 400 })
  }

  let questionIdBig: bigint
  let choiceIdBig: bigint
  try {
    questionIdBig = BigInt(questionId)
    choiceIdBig = BigInt(choiceId)
  } catch {
    return NextResponse.json({ error: 'Invalid questionId or choiceId' }, { status: 400 })
  }

  const session = await prisma.examSession.findUnique({ where: { id: sessionId }, include: { tryout: true } })
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (String(session.userId) !== String(auth.sub) && auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  if (session.status !== 'ONGOING') {
    return NextResponse.json({ error: 'Session is not active' }, { status: 409 })
  }

  const now = new Date()
  const deadline = new Date(session.startedAt.getTime() + session.tryout.durationMinutes * 60 * 1000)
  if (now > deadline) {
    await prisma.examSession.update({ where: { id: sessionId }, data: { status: 'EXPIRED', finishedAt: session.finishedAt ?? now } })
    return NextResponse.json({ error: 'Session has expired' }, { status: 409 })
  }

  const assignment = await prisma.sessionQuestion.findUnique({ where: { sessionId_questionId: { sessionId, questionId: questionIdBig } } })
  if (!assignment) return NextResponse.json({ error: 'Question is not part of this session' }, { status: 400 })

  const choice = await prisma.choice.findUnique({ where: { id: choiceIdBig } })
  if (!choice) return NextResponse.json({ error: 'Choice not found' }, { status: 404 })
  if (choice.questionId !== questionIdBig) {
    return NextResponse.json({ error: 'Choice does not belong to question' }, { status: 400 })
  }
  const isCorrect = choice.isCorrect

  await prisma.examAnswer.upsert({
    where: { sessionId_questionId: { sessionId, questionId: questionIdBig } },
    update: { choiceId: choiceIdBig, isCorrect, scoreAwarded: isCorrect ? 1 : 0 },
    create: { sessionId, questionId: questionIdBig, choiceId: choiceIdBig, isCorrect, scoreAwarded: isCorrect ? 1 : 0 }
  })

  const agg = await prisma.examAnswer.aggregate({ where: { sessionId }, _sum: { scoreAwarded: true } })
  await prisma.examSession.update({ where: { id: sessionId }, data: { rawScore: agg._sum.scoreAwarded || 0 } })

  return NextResponse.json({ ok: true })
}
