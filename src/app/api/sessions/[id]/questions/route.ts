import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyJwt } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let sessionId: bigint
  try { sessionId = BigInt(params.id) } catch { return NextResponse.json({ error: 'Invalid session id' }, { status: 400 }) }

  const session = await prisma.examSession.findUnique({ where: { id: sessionId }, include: { tryout: true } })
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (String(session.userId) !== String(auth.sub) && auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  if (session.status !== 'ONGOING') return NextResponse.json({ error: 'Session is not active' }, { status: 409 })

  const sQuestions = await prisma.sessionQuestion.findMany({
    where: { sessionId },
    orderBy: { position: 'asc' },
    include: { question: { include: { choices: { orderBy: { orderNo: 'asc' } } } } }
  })

  const answers = await prisma.examAnswer.findMany({ where: { sessionId }, select: { questionId: true, choiceId: true } })
  const amap = new Map(answers.map(a => [String(a.questionId), a.choiceId || null]))

  const list = sQuestions.map(sq => {
    const rawSelected = amap.get(String(sq.questionId))
    return {
      id: sq.questionId.toString(),
      position: sq.position,
      stem: sq.question.stem,
      type: sq.question.type,
      choices: sq.question.choices.map(c => ({ id: c.id.toString(), label: c.label, content: c.content })),
      selectedChoiceId: rawSelected === null || rawSelected === undefined ? null : rawSelected.toString()
    }
  })

  const deadline = new Date(session.startedAt.getTime() + session.tryout.durationMinutes * 60 * 1000)
  const now = new Date()
  if (now > deadline) {
    await prisma.examSession.update({ where: { id: sessionId }, data: { status: 'EXPIRED', finishedAt: session.finishedAt ?? now } })
    return NextResponse.json({ error: 'Session has expired' }, { status: 409 })
  }

  return NextResponse.json({ questions: list, startedAt: session.startedAt, deadline, now })
}
