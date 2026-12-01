import { Prisma } from '@prisma/client';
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

const ACADEMIC_CATEGORIES = [
  { name: 'Hackathon Winner', points: 100 },
  { name: 'Hackathon Participation', points: 30 },
  { name: 'Internship', points: 60 },
  { name: 'Paper Presentation', points: 50 },
  { name: 'Project Competition', points: 40 },
];

const SPORTS_CATEGORIES = [
  { name: 'Intra College', points: 30 },
  { name: 'Inter College', points: 60 },
  { name: 'Zonal', points: 90 },
  { name: 'State', points: 120 },
  { name: 'National', points: 180 },
  { name: 'International', points: 300 },
];

export async function ensureDefaultCategories(): Promise<void> {
  const existing = await prisma.achievementCategory.count();
  if (existing > 0) return;

  const academic = await prisma.achievementCategory.create({
    data: { name: 'Academics', type: 'ACADEMIC', points: 0 },
  });
  const sports = await prisma.achievementCategory.create({
    data: { name: 'Sports', type: 'SPORTS', points: 0 },
  });

  await prisma.achievementCategory.createMany({
    data: [
      ...ACADEMIC_CATEGORIES.map((c) => ({
        ...c,
        type: 'ACADEMIC' as const,
        parentId: academic.id,
      })),
      ...SPORTS_CATEGORIES.map((c) => ({
        ...c,
        type: 'SPORTS' as const,
        parentId: sports.id,
      })),
    ],
  });

  console.log('Seeded default achievement categories');
}

const POINT_CONFIGS: Prisma.PointConfigCreateManyInput[] = [
  { category: 'ACADEMIC', subCategory: 'Hackathon Winner', achievementType: 'Hackathon', points: 100, description: 'Winner of a hackathon event' },
  { category: 'ACADEMIC', subCategory: 'Hackathon Participation', achievementType: 'Hackathon', points: 30, description: 'Participation in a hackathon' },
  { category: 'ACADEMIC', subCategory: 'Internship', achievementType: 'Internship', points: 60, description: 'Completed internship program' },
  { category: 'ACADEMIC', subCategory: 'Paper Presentation', achievementType: 'Paper', points: 50, description: 'Paper presentation at conference' },
  { category: 'ACADEMIC', subCategory: 'Project Competition', achievementType: 'Project', points: 40, description: 'Project competition winner' },
  { category: 'SPORTS', subCategory: 'Intra College', achievementType: 'Sports', points: 30, description: 'Intra college sports event' },
  { category: 'SPORTS', subCategory: 'Inter College', achievementType: 'Sports', points: 60, description: 'Inter college sports event' },
  { category: 'SPORTS', subCategory: 'Zonal', achievementType: 'Sports', points: 90, description: 'Zonal level sports event' },
  { category: 'SPORTS', subCategory: 'State', achievementType: 'Sports', points: 120, description: 'State level sports event' },
  { category: 'SPORTS', subCategory: 'National', achievementType: 'Sports', points: 180, description: 'National level sports event' },
  { category: 'SPORTS', subCategory: 'International', achievementType: 'Sports', points: 300, description: 'International sports event' },
];

export async function ensureDefaultPointConfigs(): Promise<void> {
  const existing = await prisma.pointConfig.count();
  if (existing > 0) return;

  await prisma.pointConfig.createMany({
    data: POINT_CONFIGS,
    skipDuplicates: true,
  });

  console.log(`Seeded ${POINT_CONFIGS.length} default point configs`);
}

const BADGES: Prisma.BadgeCreateManyInput[] = [
  { name: 'Hackathon Champion', description: 'Won 3 or more hackathons', icon: 'Trophy', category: 'ACADEMIC', criteria: { type: 'min_achievements', count: 3, category: 'Hackathon Winner' } },
  { name: 'Innovation Star', description: 'Earned 200+ points in academic achievements', icon: 'Lightbulb', category: 'ACADEMIC', criteria: { type: 'min_points', points: 200, category: 'ACADEMIC' } },
  { name: 'Internship Expert', description: 'Completed 2 or more internships', icon: 'Briefcase', category: 'ACADEMIC', criteria: { type: 'min_achievements', count: 2, category: 'Internship' } },
  { name: 'Sports Star', description: 'Earned 150+ points in sports', icon: 'Zap', category: 'SPORTS', criteria: { type: 'min_points', points: 150, category: 'SPORTS' } },
  { name: 'National Athlete', description: 'Participated in national level sports', icon: 'Medal', category: 'SPORTS', criteria: { type: 'specific_achievement', keyword: 'National' } },
  { name: 'International Athlete', description: 'Participated in international level sports', icon: 'Globe', category: 'SPORTS', criteria: { type: 'specific_achievement', keyword: 'International' } },
  { name: 'Academic Excellence', description: 'CGPA of 9.0 or above', icon: 'Award', category: 'ACADEMIC', criteria: { type: 'min_cgpa', value: 9.0 } },
  { name: 'Overall Performer', description: 'Overall points above 500', icon: 'Star', category: 'GENERAL', criteria: { type: 'min_points', points: 500 } },
];

export async function ensureDefaultBadges(): Promise<void> {
  const existing = await prisma.badge.count();
  if (existing > 0) return;

  await prisma.badge.createMany({ data: BADGES });
  console.log(`Seeded ${BADGES.length} default badges`);
}

export async function ensureDefaults(): Promise<void> {
  await ensureDefaultDepartments();
  await ensureDefaultCategories();
  await ensureDefaultPointConfigs();
  await ensureDefaultBadges();
}
