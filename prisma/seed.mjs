import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding...')
  const adminRole = await prisma.role.upsert({ where: { name: 'admin' }, update: {}, create: { name: 'admin' } })
  const userRole = await prisma.role.upsert({ where: { name: 'user' }, update: {}, create: { name: 'user' } })

  await prisma.user.upsert({
    where: { email: 'admin@tryout.pro' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@tryout.pro',
      passwordHash: await bcrypt.hash('admin123', 10),
      roles: { create: { roleId: adminRole.id } }
    }
  })

  const subject = await prisma.subject.upsert({ where: { name: 'TWK' }, update: {}, create: { name: 'TWK' } })
  const category = await prisma.category.upsert({ where: { name: 'Pengetahuan Umum' }, update: {}, create: { name: 'Pengetahuan Umum' } })

  const bank = await prisma.questionBank.create({
    data: { title: 'TWK Dasar 01', subjectId: subject.id, categoryId: category.id, difficulty: 'MEDIUM', isActive: true }
  })

  await prisma.question.create({
    data: {
      bankId: bank.id,
      stem: 'Pancasila sila ke-3 berbunyi...',
      type: 'SINGLE_CHOICE',
      choices: { create: [
        { label: 'A', content: 'Ketuhanan yang Maha Esa', isCorrect: false, orderNo: 1 },
        { label: 'B', content: 'Kemanusiaan yang adil dan beradab', isCorrect: false, orderNo: 2 },
        { label: 'C', content: 'Persatuan Indonesia', isCorrect: true, orderNo: 3 },
        { label: 'D', content: 'Kerakyatan yang dipimpin oleh hikmat kebijaksanaan...', isCorrect: false, orderNo: 4 },
      ]},
      explanation: { create: { explanationText: 'Sila ke-3 adalah Persatuan Indonesia.' } }
    }
  })

  await prisma.question.create({
    data: {
      bankId: bank.id,
      stem: 'Bentuk negara Indonesia adalah...',
      type: 'SINGLE_CHOICE',
      choices: { create: [
        { label: 'A', content: 'Kerajaan', isCorrect: false, orderNo: 1 },
        { label: 'B', content: 'Serikat', isCorrect: true, orderNo: 2 },
        { label: 'C', content: 'Kesatuan', isCorrect: false, orderNo: 3 },
        { label: 'D', content: 'Federasi', isCorrect: false, orderNo: 4 },
      ]}
    }
  })

  await prisma.tryout.create({
    data: {
      title: 'Tryout TWK Pemula',
      description: 'Latihan dasar TWK',
      durationMinutes: 30,
      isPublished: true,
      sets: { create: [{ bankId: bank.id, pickCount: 2, pickStrategy: 'RANDOM' }] }
    }
  })

  await prisma.user.upsert({
    where: { email: 'user@tryout.pro' },
    update: {},
    create: { name: 'User', email: 'user@tryout.pro', passwordHash: await bcrypt.hash('user12345', 10), roles: { create: { roleId: userRole.id } } }
  })

  console.log('✅ Seed done. Admin: admin@tryout.pro / admin123')
}
main().catch(e => { console.error(e); process.exit(1) }).finally(async () => { await prisma.$disconnect() })
