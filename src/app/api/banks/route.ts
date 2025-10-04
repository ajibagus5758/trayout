import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyJwt } from '@/lib/auth'

export async function GET() {
  const banks = await prisma.questionBank.findMany({
    include: { subject: true, category: true, _count: { select: { questions: true } } },
    orderBy: { createdAt: 'desc' }
  })
  const data = banks.map(b => ({
    id: b.id.toString(),
    title: b.title,
    subject: b.subject?.name || null,
    category: b.category?.name || null,
    questions: b._count.questions,
    isActive: b.isActive
  }))
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const bearer = req.headers.get('authorization')?.replace('Bearer ', '') || ''
  const cookie = req.cookies.get('token')?.value || ''
  const token = bearer || cookie
  const auth = verifyJwt(token)
  if (!auth || auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json()
  const bank = await prisma.questionBank.create({
    data: { title: body.title, difficulty: 'MEDIUM', isActive: true }
  })
  return NextResponse.json({ id: bank.id.toString() }, { status: 201 })
}
