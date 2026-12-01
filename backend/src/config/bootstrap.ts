import { prisma } from './database';

/**
 * Default departments used by the registration dropdown.
 * Seeded idempotently on startup so a fresh database is usable
 * before an admin configures departments manually.
 */
export const DEFAULT_DEPARTMENTS = [
  { name: 'Computer Science & Engineering', shortName: 'CSE', code: 'CS' },
  { name: 'Electronics & Communication Engineering', shortName: 'ECE', code: 'EC' },
  { name: 'Mechanical Engineering', shortName: 'ME', code: 'ME' },
  { name: 'Electrical & Electronics Engineering', shortName: 'EEE', code: 'EE' },
  { name: 'Civil Engineering', shortName: 'CE', code: 'CE' },
  { name: 'Information Technology', shortName: 'IT', code: 'IT' },
];

export async function ensureDefaultDepartments(): Promise<void> {
  const existing = await prisma.department.count();
  if (existing > 0) return;

  await prisma.department.createMany({
    data: DEFAULT_DEPARTMENTS,
    skipDuplicates: true,
  });

  console.log(`Seeded ${DEFAULT_DEPARTMENTS.length} default departments`);
}
