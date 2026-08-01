import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Resetting database — removing all demo/fake data...');

  await prisma.$transaction([
    prisma.achievementFile.deleteMany(),
    prisma.achievement.deleteMany(),
    prisma.studentBadge.deleteMany(),
    prisma.cGPAEntry.deleteMany(),
    prisma.cGPAUpload.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.studentProfile.deleteMany(),
    prisma.teacherProfile.deleteMany(),
    prisma.adminProfile.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const deptCount = await prisma.department.count();
  const catCount = await prisma.achievementCategory.count();
  const pointCount = await prisma.pointConfig.count();
  const badgeCount = await prisma.badge.count();
  console.log(`Kept reference data: ${deptCount} departments, ${catCount} categories, ${pointCount} point configs, ${badgeCount} badges`);

  const hashedPassword = await bcrypt.hash('password123', 12);
  await prisma.user.create({
    data: {
      name: 'Administrator',
      email: 'admin@college.edu',
      password: hashedPassword,
      role: 'ADMIN',
      adminProfile: { create: { employeeId: 'ADM001' } },
    },
  });
  console.log('Created admin account: admin@college.edu / password123');

  const left = await prisma.user.count();
  const achLeft = await prisma.achievement.count();
  console.log(`Remaining users: ${left}, achievements: ${achLeft}`);
  console.log('Reset complete! Database is ready for original data.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
