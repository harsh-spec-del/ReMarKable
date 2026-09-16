import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const missing = [
    { category: 'ACADEMIC', subCategory: 'Paper Presentation', achievementType: 'Paper', points: 50, description: 'Paper presentation at conference' },
    { category: 'ACADEMIC', subCategory: 'Project Competition', achievementType: 'Project', points: 40, description: 'Project competition winner' },
  ];

  for (const cfg of missing) {
    const existing = await prisma.pointConfig.findFirst({
      where: { category: cfg.category, subCategory: cfg.subCategory }
    });
    if (!existing) {
      await prisma.pointConfig.create({ data: cfg });
      console.log(`Added: ${cfg.subCategory}`);
    } else {
      console.log(`Exists: ${cfg.subCategory}`);
    }
  }
  console.log('Done');
}

main().finally(() => prisma.$disconnect());