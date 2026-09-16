import { PrismaClient, UserRole, Year, AchievementType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create Departments
  const departments = await Promise.all([
    prisma.department.create({ data: { name: 'Computer Science & Engineering', shortName: 'CSE', code: 'CS' } }),
    prisma.department.create({ data: { name: 'Electronics & Communication Engineering', shortName: 'ECE', code: 'EC' } }),
    prisma.department.create({ data: { name: 'Mechanical Engineering', shortName: 'ME', code: 'ME' } }),
    prisma.department.create({ data: { name: 'Electrical & Electronics Engineering', shortName: 'EEE', code: 'EE' } }),
    prisma.department.create({ data: { name: 'Civil Engineering', shortName: 'CE', code: 'CE' } }),
    prisma.department.create({ data: { name: 'Information Technology', shortName: 'IT', code: 'IT' } }),
  ]);

  // Create Admin
  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@college.edu',
      password: hashedPassword,
      role: 'ADMIN',
      phone: '+91-9999999999',
      adminProfile: { create: { employeeId: 'ADM001' } },
    },
  });
  console.log('Admin created:', adminUser.email);

  // Create Teachers
  const teacherData = [
    { name: 'Dr. R. Kumar', email: 'rkumar@college.edu', dept: 0, empId: 'TCH001' },
    { name: 'Dr. S. Priya', email: 'spriya@college.edu', dept: 0, empId: 'TCH002' },
    { name: 'Prof. A. Sharma', email: 'asharma@college.edu', dept: 1, empId: 'TCH003' },
    { name: 'Dr. M. Reddy', email: 'mreddy@college.edu', dept: 2, empId: 'TCH004' },
    { name: 'Prof. L. Thomas', email: 'lthomas@college.edu', dept: 3, empId: 'TCH005' },
    { name: 'Dr. P. Verma', email: 'pverma@college.edu', dept: 5, empId: 'TCH006' },
  ];

  const teachers = await Promise.all(
    teacherData.map((t) =>
      prisma.user.create({
        data: {
          name: t.name,
          email: t.email,
          password: hashedPassword,
          role: 'TEACHER',
          teacherProfile: {
            create: { departmentId: departments[t.dept].id, employeeId: t.empId },
          },
        },
      })
    )
  );
  console.log(`${teachers.length} teachers created`);

  // Achievement Categories
  const academicParent = await prisma.achievementCategory.create({
    data: { name: 'Academics', type: 'ACADEMIC', points: 0 },
  });

  const sportsParent = await prisma.achievementCategory.create({
    data: { name: 'Sports', type: 'SPORTS', points: 0 },
  });

  const categories = await Promise.all([
    prisma.achievementCategory.create({ data: { name: 'Hackathon Winner', type: 'ACADEMIC', parentId: academicParent.id, points: 100 } }),
    prisma.achievementCategory.create({ data: { name: 'Hackathon Participation', type: 'ACADEMIC', parentId: academicParent.id, points: 30 } }),
    prisma.achievementCategory.create({ data: { name: 'Internship', type: 'ACADEMIC', parentId: academicParent.id, points: 60 } }),
    prisma.achievementCategory.create({ data: { name: 'Paper Presentation', type: 'ACADEMIC', parentId: academicParent.id, points: 50 } }),
    prisma.achievementCategory.create({ data: { name: 'Project Competition', type: 'ACADEMIC', parentId: academicParent.id, points: 40 } }),
    prisma.achievementCategory.create({ data: { name: 'Intra College', type: 'SPORTS', parentId: sportsParent.id, points: 30 } }),
    prisma.achievementCategory.create({ data: { name: 'Inter College', type: 'SPORTS', parentId: sportsParent.id, points: 60 } }),
    prisma.achievementCategory.create({ data: { name: 'Zonal', type: 'SPORTS', parentId: sportsParent.id, points: 90 } }),
    prisma.achievementCategory.create({ data: { name: 'State', type: 'SPORTS', parentId: sportsParent.id, points: 120 } }),
    prisma.achievementCategory.create({ data: { name: 'National', type: 'SPORTS', parentId: sportsParent.id, points: 180 } }),
    prisma.achievementCategory.create({ data: { name: 'International', type: 'SPORTS', parentId: sportsParent.id, points: 300 } }),
  ]);

  // Point Configs
  await Promise.all([
    prisma.pointConfig.create({ data: { category: 'ACADEMIC', subCategory: 'Hackathon Winner', achievementType: 'Hackathon', points: 100, description: 'Winner of a hackathon event' } }),
    prisma.pointConfig.create({ data: { category: 'ACADEMIC', subCategory: 'Hackathon Participation', achievementType: 'Hackathon', points: 30, description: 'Participation in a hackathon' } }),
    prisma.pointConfig.create({ data: { category: 'ACADEMIC', subCategory: 'Internship', achievementType: 'Internship', points: 60, description: 'Completed internship program' } }),
    prisma.pointConfig.create({ data: { category: 'ACADEMIC', subCategory: 'Paper Presentation', achievementType: 'Paper', points: 50, description: 'Paper presentation at conference' } }),
    prisma.pointConfig.create({ data: { category: 'ACADEMIC', subCategory: 'Project Competition', achievementType: 'Project', points: 40, description: 'Project competition winner' } }),
    prisma.pointConfig.create({ data: { category: 'SPORTS', subCategory: 'Intra College', achievementType: 'Sports', points: 30, description: 'Intra college sports event' } }),
    prisma.pointConfig.create({ data: { category: 'SPORTS', subCategory: 'Inter College', achievementType: 'Sports', points: 60, description: 'Inter college sports event' } }),
    prisma.pointConfig.create({ data: { category: 'SPORTS', subCategory: 'Zonal', achievementType: 'Sports', points: 90, description: 'Zonal level sports event' } }),
    prisma.pointConfig.create({ data: { category: 'SPORTS', subCategory: 'State', achievementType: 'Sports', points: 120, description: 'State level sports event' } }),
    prisma.pointConfig.create({ data: { category: 'SPORTS', subCategory: 'National', achievementType: 'Sports', points: 180, description: 'National level sports event' } }),
    prisma.pointConfig.create({ data: { category: 'SPORTS', subCategory: 'International', achievementType: 'Sports', points: 300, description: 'International sports event' } }),
  ]);

  // Badges
  await Promise.all([
    prisma.badge.create({
      data: { name: 'Hackathon Champion', description: 'Won 3 or more hackathons', icon: 'Trophy', category: 'ACADEMIC', criteria: { type: 'min_achievements', count: 3, category: 'Hackathon Winner' } },
    }),
    prisma.badge.create({
      data: { name: 'Innovation Star', description: 'Earned 200+ points in academic achievements', icon: 'Lightbulb', category: 'ACADEMIC', criteria: { type: 'min_points', points: 200, category: 'ACADEMIC' } },
    }),
    prisma.badge.create({
      data: { name: 'Internship Expert', description: 'Completed 2 or more internships', icon: 'Briefcase', category: 'ACADEMIC', criteria: { type: 'min_achievements', count: 2, category: 'Internship' } },
    }),
    prisma.badge.create({
      data: { name: 'Sports Star', description: 'Earned 150+ points in sports', icon: 'Zap', category: 'SPORTS', criteria: { type: 'min_points', points: 150, category: 'SPORTS' } },
    }),
    prisma.badge.create({
      data: { name: 'National Athlete', description: 'Participated in national level sports', icon: 'Medal', category: 'SPORTS', criteria: { type: 'specific_achievement', keyword: 'National' } },
    }),
    prisma.badge.create({
      data: { name: 'International Athlete', description: 'Participated in international level sports', icon: 'Globe', category: 'SPORTS', criteria: { type: 'specific_achievement', keyword: 'International' } },
    }),
    prisma.badge.create({
      data: { name: 'Academic Excellence', description: 'CGPA of 9.0 or above', icon: 'Award', category: 'ACADEMIC', criteria: { type: 'min_cgpa', value: 9.0 } },
    }),
    prisma.badge.create({
      data: { name: 'Overall Performer', description: 'Overall points above 500', icon: 'Star', category: 'GENERAL', criteria: { type: 'min_points', points: 500 } },
    }),
  ]);

  // Create Students
  const studentNames = [
    { name: 'Arun Kumar', reg: 'CS2021001', dept: 0, year: 'THIRD' as Year, cgpa: 9.2, section: 'A' },
    { name: 'Bhavana Reddy', reg: 'CS2021002', dept: 0, year: 'THIRD' as Year, cgpa: 8.9, section: 'A' },
    { name: 'Chirag Patel', reg: 'CS2021003', dept: 0, year: 'THIRD' as Year, cgpa: 8.5, section: 'B' },
    { name: 'Divya Sharma', reg: 'CS2021004', dept: 0, year: 'FOURTH' as Year, cgpa: 9.5, section: 'A' },
    { name: 'Esha Gupta', reg: 'EC2021001', dept: 1, year: 'THIRD' as Year, cgpa: 8.7, section: 'A' },
    { name: 'Farhan Khan', reg: 'EC2021002', dept: 1, year: 'THIRD' as Year, cgpa: 8.2, section: 'B' },
    { name: 'Gowri Nathan', reg: 'EC2021003', dept: 1, year: 'FOURTH' as Year, cgpa: 9.0, section: 'A' },
    { name: 'Harish Rao', reg: 'ME2021001', dept: 2, year: 'THIRD' as Year, cgpa: 8.4, section: 'A' },
    { name: 'Ishaan Verma', reg: 'ME2021002', dept: 2, year: 'FOURTH' as Year, cgpa: 8.1, section: 'A' },
    { name: 'Janani Devi', reg: 'EE2021001', dept: 3, year: 'THIRD' as Year, cgpa: 8.8, section: 'A' },
    { name: 'Karthik Raja', reg: 'EE2021002', dept: 3, year: 'FOURTH' as Year, cgpa: 7.9, section: 'B' },
    { name: 'Lakshmi Priya', reg: 'CE2021001', dept: 4, year: 'THIRD' as Year, cgpa: 8.6, section: 'A' },
    { name: 'Manoj Kumar', reg: 'CE2021002', dept: 4, year: 'FOURTH' as Year, cgpa: 8.3, section: 'A' },
    { name: 'Nithya Sree', reg: 'IT2021001', dept: 5, year: 'THIRD' as Year, cgpa: 9.1, section: 'A' },
    { name: 'Om Prakash', reg: 'IT2021002', dept: 5, year: 'THIRD' as Year, cgpa: 8.0, section: 'B' },
    { name: 'Pooja Singh', reg: 'IT2021003', dept: 5, year: 'FOURTH' as Year, cgpa: 9.3, section: 'A' },
    { name: 'Rahul Joshi', reg: 'CS2022001', dept: 0, year: 'SECOND' as Year, cgpa: 8.7, section: 'A' },
    { name: 'Sneha Roy', reg: 'CS2022002', dept: 0, year: 'SECOND' as Year, cgpa: 9.0, section: 'B' },
    { name: 'Tarun Mehta', reg: 'EC2022001', dept: 1, year: 'SECOND' as Year, cgpa: 8.5, section: 'A' },
    { name: 'Usha Rani', reg: 'ME2022001', dept: 2, year: 'SECOND' as Year, cgpa: 8.2, section: 'A' },
    { name: 'Vikas Bhat', reg: 'CS2023001', dept: 0, year: 'FIRST' as Year, cgpa: 8.9, section: 'A' },
    { name: 'Yashwant Singh', reg: 'CS2023002', dept: 0, year: 'FIRST' as Year, cgpa: 8.4, section: 'B' },
    { name: 'Zara Khan', reg: 'EC2023001', dept: 1, year: 'FIRST' as Year, cgpa: 8.1, section: 'A' },
    { name: 'Aditya Varma', reg: 'IT2023001', dept: 5, year: 'FIRST' as Year, cgpa: 8.6, section: 'A' },
  ];

  const students = await Promise.all(
    studentNames.map((s, i) =>
      prisma.user.create({
        data: {
          name: s.name,
          email: `${s.reg.toLowerCase()}@college.edu`,
          password: hashedPassword,
          role: 'STUDENT',
          studentProfile: {
            create: {
              registerNumber: s.reg,
              departmentId: departments[s.dept].id,
              year: s.year,
              section: s.section,
              cgpa: s.cgpa,
              overallPoints: 0,
            },
          },
        },
      })
    )
  );
  console.log(`${students.length} students created`);

  // Sample Achievements for students
  const sampleAchievements = [
    { student: 0, cat: 0, title: 'Smart India Hackathon 2025 Winner', org: 'Ministry of Education', points: 100 },
    { student: 0, cat: 2, title: 'Summer Internship at Google', org: 'Google India', points: 60 },
    { student: 0, cat: 9, title: 'National Level Badminton Championship', org: 'Sports Authority of India', points: 180 },
    { student: 1, cat: 0, title: 'Hackathon Winner - CodeFest 2025', org: 'IIT Madras', points: 100 },
    { student: 1, cat: 3, title: 'Paper Presentation at IEEE Conference', org: 'IEEE', points: 50 },
    { student: 1, cat: 8, title: 'State Level Chess Championship', org: 'Tamil Nadu Chess Association', points: 120 },
    { student: 2, cat: 1, title: 'Hackathon Participant - HackHarvard', org: 'Harvard University', points: 30 },
    { student: 2, cat: 2, title: 'Internship at Microsoft', org: 'Microsoft India', points: 60 },
    { student: 3, cat: 9, title: 'National Athletics Meet - Gold Medal', org: 'Athletics Federation of India', points: 180 },
    { student: 3, cat: 0, title: 'AI Hackathon Winner', org: 'NVIDIA', points: 100 },
    { student: 3, cat: 2, title: 'Research Internship at IIT Bombay', org: 'IIT Bombay', points: 60 },
    { student: 4, cat: 1, title: 'Hackathon Participation - HackTheFuture', org: 'Tech Mahindra', points: 30 },
    { student: 4, cat: 6, title: 'Inter College Cricket Tournament', org: 'Anna University', points: 60 },
    { student: 5, cat: 2, title: 'Internship at Bosch', org: 'Bosch India', points: 60 },
    { student: 5, cat: 5, title: 'Intra College Football Winner', org: 'College Sports Council', points: 30 },
    { student: 6, cat: 10, title: 'International Coding Competition', org: 'ACM ICPC', points: 300 },
    { student: 6, cat: 3, title: 'Paper Published in International Journal', org: 'Springer', points: 50 },
    { student: 7, cat: 7, title: 'Zonal Level Basketball Tournament', org: 'Sports Council', points: 90 },
    { student: 7, cat: 2, title: 'Internship at Tata Motors', org: 'Tata Motors', points: 60 },
    { student: 8, cat: 8, title: 'State Level Powerlifting Championship', org: 'State Sports Council', points: 120 },
    { student: 9, cat: 0, title: 'Hackathon Winner - ElectraHack', org: 'IIT Delhi', points: 100 },
    { student: 10, cat: 2, title: 'Internship at Siemens', org: 'Siemens India', points: 60 },
    { student: 10, cat: 6, title: 'Inter College Debate Competition Winner', org: 'University Debate Society', points: 60 },
    { student: 11, cat: 7, title: 'Zonal Level Volleyball Runner-up', org: 'Sports Authority', points: 90 },
    { student: 12, cat: 2, title: 'Internship at L&T Construction', org: 'Larsen & Toubro', points: 60 },
    { student: 13, cat: 10, title: 'International Hackathon Finalist', org: 'UNESCO', points: 300 },
    { student: 13, cat: 0, title: 'Hackathon Winner - CodeChef Championship', org: 'CodeChef', points: 100 },
    { student: 13, cat: 2, title: 'Internship at Amazon', org: 'Amazon India', points: 60 },
    { student: 14, cat: 1, title: 'Hackathon Participant - HackInTheNorth', org: 'IIIT Hyderabad', points: 30 },
    { student: 15, cat: 9, title: 'National Level Swimming Champion', org: 'Swimming Federation', points: 180 },
    { student: 15, cat: 3, title: 'Paper Presentation at National Conference', org: 'CSIR', points: 50 },
    { student: 16, cat: 0, title: 'Freshman Hackathon Winner', org: 'College Tech Fest', points: 100 },
    { student: 17, cat: 2, title: 'Summer Internship Program', org: 'ZS Campus', points: 60 },
    { student: 17, cat: 6, title: 'Inter College Quiz Winner', org: 'Quiz Society', points: 60 },
    { student: 18, cat: 3, title: 'Technical Paper Competition Winner', org: 'IEEE Madras Section', points: 50 },
    { student: 20, cat: 1, title: 'First Year Hackathon Participant', org: 'College Tech Club', points: 30 },
    { student: 23, cat: 2, title: 'Internship at Infosys Springboard', org: 'Infosys', points: 60 },
  ];

  const createdAchievements = [];
  for (const ach of sampleAchievements) {
    const achievement = await prisma.achievement.create({
      data: {
        studentId: (await prisma.studentProfile.findUnique({ where: { userId: students[ach.student].id } }))!.id,
        categoryId: categories[ach.cat].id,
        title: ach.title,
        organization: ach.org,
        achievementDate: new Date('2025-01-01'),
        status: 'APPROVED',
        points: ach.points,
        verifiedById: teachers[Math.floor(Math.random() * teachers.length)].id,
        verifiedAt: new Date(),
      },
    });
    createdAchievements.push(achievement);
  }
  console.log(`${createdAchievements.length} achievements created`);

  for (const ach of createdAchievements) {
    await prisma.studentProfile.update({
      where: { id: ach.studentId },
      data: { overallPoints: { increment: ach.points } },
    });
  }

  const allStudents = await prisma.studentProfile.findMany({
    orderBy: { overallPoints: 'desc' },
  });

  const grouped = new Map<string, typeof allStudents>();
  for (const s of allStudents) {
    const key = `${s.departmentId}-${s.year}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(s);
  }

  for (const [, group] of grouped) {
    for (let i = 0; i < group.length; i++) {
      await prisma.studentProfile.update({
        where: { id: group[i].id },
        data: { rank: i + 1 },
      });
    }
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
