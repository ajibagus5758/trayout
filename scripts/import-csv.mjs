import fs from 'fs'
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

function parseCSV(text) {
  const rows = []
  let i = 0, cur = [], field = '', inq = false
  while (i <= text.length) {
    const ch = text[i] || '\n'
    if (ch === '"' && text[i+1] === '"') { field += '"'; i += 2; continue }
    if (ch === '"') { inq = !inq; i++; continue }
    if (!inq && (ch === ',' || ch === '\n' || ch === '\r')) {
      cur.push(field); field = ''
      if (ch === '\n') { if (cur.length && !(cur.length===1 && cur[0]==='')) rows.push(cur); cur = [] }
      i++; continue
    }
    field += ch; i++
  }
  const header = rows.shift().map(h => h.trim())
  return rows.map(r => Object.fromEntries(header.map((h, idx) => [h, (r[idx]||'').trim()])))
}

async function upsertSubject(name) {
  if (!name) return null
  const found = await prisma.subject.findUnique({ where: { name } })
  if (found) return found
  return prisma.subject.create({ data: { name } })
}
async function upsertCategory(name) {
  if (!name) return null
  const found = await prisma.category.findUnique({ where: { name } })
  if (found) return found
  return prisma.category.create({ data: { name, description: '' } })
}

async function importBanks(file) {
  const text = fs.readFileSync(file, 'utf8')
  const rows = parseCSV(text)
  const refMap = new Map()
  for (const r of rows) {
    const subject = await upsertSubject(r.subject)
    const category = await upsertCategory(r.category)
    const bank = await prisma.questionBank.create({
      data: { title: r.title, subjectId: subject?.id || null, categoryId: category?.id || null, difficulty: (r.difficulty || 'MEDIUM'), isActive: (String(r.isActive).toLowerCase() === 'true') }
    })
    refMap.set(r.bank_ref, bank.id)
    console.log('✓ bank:', r.bank_ref, '->', String(bank.id))
  }
  return refMap
}

async function importQuestions(file, bankRefMap) {
  const text = fs.readFileSync(file, 'utf8')
  const rows = parseCSV(text)
  for (const r of rows) {
    const bankId = bankRefMap.get(r.bank_ref)
    if (!bankId) { console.warn('! bank_ref not found:', r.bank_ref); continue }
    const correct = (r.correct || '').trim().toUpperCase()
    const isC = (label) => label === correct
    const q = await prisma.question.create({
      data: {
        bankId,
        stem: r.stem,
        type: r.type || 'SINGLE_CHOICE',
        difficulty: 1,
        choices: {
          create: [
            { label: 'A', content: r.choiceA, isCorrect: isC('A'), orderNo: 1 },
            { label: 'B', content: r.choiceB, isCorrect: isC('B'), orderNo: 2 },
            { label: 'C', content: r.choiceC, isCorrect: isC('C'), orderNo: 3 },
            { label: 'D', content: r.choiceD, isCorrect: isC('D'), orderNo: 4 },
          ]
        },
        ...(r.explanation ? { explanation: { create: { explanationText: r.explanation } } } : {})
      }
    })
    console.log('✓ question:', String(q.id), 'in bank_ref', r.bank_ref)
  }
}

async function main() {
  const banksFile = process.argv[2] || 'data/banks.sample.csv'
  const questionsFile = process.argv[3] || 'data/questions.sample.csv'
  console.log('📥 Importing CSV...')
  const map = await importBanks(banksFile)
  await importQuestions(questionsFile, map)
  console.log('✅ Import done.')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(async () => { await prisma.$disconnect() })
