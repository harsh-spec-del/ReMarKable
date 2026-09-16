import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated } from '../utils/response';
import { parsePagination, asString } from '../utils/helpers';
import { NotFoundError, ValidationError } from '../utils/errors';
import { withFileUrls } from '../config/storage';
import * as XLSX from 'xlsx';
import { generateProfessionalReport } from '../services/pdf/reportGenerator';
import { TeacherReportData } from '../services/pdf/reportTypes';

export class TeacherController {
  private getTeacherProfileId = async (userId: string) => {
    const teacher = await prisma.teacherProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!teacher) throw new NotFoundError('Teacher profile');
    return teacher.id;
  };

  getPendingVerifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const departmentId = asString(req.query.departmentId);
      const year = asString(req.query.year);
      const categoryId = asString(req.query.categoryId);

      const where: any = { status: 'PENDING' };

      if (categoryId) where.categoryId = categoryId;
      if (departmentId || year) {
        where.student = {};
        if (departmentId) where.student.departmentId = departmentId;
        if (year) where.student.year = year;
      }

      if (req.user!.role === 'TEACHER') {
        const teacherId = await this.getTeacherProfileId(req.user!.id);
        where.student = { ...(where.student || {}), assignedTeacherId: teacherId };
      }

      const [achievements, total] = await Promise.all([
        prisma.achievement.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            category: { include: { parent: true } },
            student: {
              include: {
                user: { select: { name: true, email: true, photo: true } },
                department: true,
              },
            },
            files: true,
          },
        }),
        prisma.achievement.count({ where }),
      ]);

      const withUrls = await Promise.all(
        achievements.map(async (a) => ({ ...a, files: await withFileUrls(a.files) }))
      );

      sendPaginated(res, withUrls, total, page, limit);
    } catch (error) {
      next(error);
    }
  };

  verify = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { status, remarks } = req.body;

      if (!['APPROVED', 'REJECTED'].includes(status)) {
        throw new ValidationError('Status must be APPROVED or REJECTED');
      }

      const achievement = await prisma.achievement.findUnique({
        where: { id },
        include: { category: { include: { parent: true } }, student: true },
      });

      if (!achievement) throw new NotFoundError('Achievement');
      if (achievement.status !== 'PENDING') {
        throw new ValidationError('Achievement already verified');
      }

      if (req.user!.role === 'TEACHER') {
        const teacherId = await this.getTeacherProfileId(req.user!.id);
        if (achievement.student.assignedTeacherId !== teacherId) {
          throw new ValidationError('You can only verify achievements of your assigned students');
        }
      }

      let points = 0;
      if (status === 'APPROVED') {
        points = achievement.category.points;

        // Map achievement category names to achievementType for pointConfig lookup
        const typeMap: Record<string, string> = {
          'Hackathon Winner': 'Hackathon',
          'Hackathon Participation': 'Hackathon',
          'Internship': 'Internship',
          'Paper Presentation': 'Paper',
          'Project Competition': 'Project',
          'Intra College': 'Sports',
          'Inter College': 'Sports',
          'Zonal': 'Sports',
          'State': 'Sports',
          'National': 'Sports',
          'International': 'Sports',
        };
        const achievementType = typeMap[achievement.category.name] || 'Other';

        const configPoint = await prisma.pointConfig.findFirst({
          where: {
            category: achievement.category.type,
            subCategory: achievement.category.name,
            achievementType,
          },
        });
        if (configPoint) points = configPoint.points;
      }

      const updated = await prisma.achievement.update({
        where: { id },
        data: {
          status,
          points,
          teacherRemarks: remarks || null,
          verifiedById: req.user!.id,
          verifiedAt: new Date(),
        },
      });

      if (status === 'APPROVED') {
        const typeField = achievement.category.type === 'SPORTS' ? 'sportsPoints' : 'academicPoints';
        await prisma.studentProfile.update({
          where: { id: achievement.studentId },
          data: {
            overallPoints: { increment: points },
            [typeField]: { increment: points },
          },
        });

        await this.recalculateRank(achievement.studentId);
        await this.evaluateBadges(achievement.studentId);

        await prisma.notification.create({
          data: {
            userId: achievement.student.userId,
            title: 'Achievement Approved!',
            message: `"${achievement.title}" has been approved. You earned ${points} points.`,
            type: 'ACHIEVEMENT_APPROVED',
            link: `/student/achievements/${id}`,
          },
        });
      } else {
        await prisma.notification.create({
          data: {
            userId: achievement.student.userId,
            title: 'Achievement Rejected',
            message: `"${achievement.title}" was rejected.${remarks ? ` Reason: ${remarks}` : ''}`,
            type: 'ACHIEVEMENT_REJECTED',
            link: `/student/achievements/${id}`,
          },
        });
      }

      if (remarks) {
        await prisma.notification.create({
          data: {
            userId: achievement.student.userId,
            title: 'Teacher Remarks',
            message: `Remarks on "${achievement.title}": ${remarks}`,
            type: 'TEACHER_REMARKS',
            link: `/student/achievements/${id}`,
          },
        });
      }

      sendSuccess(res, { achievement: updated });
    } catch (error) {
      next(error);
    }
  };

  uploadCGPA = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) throw new ValidationError('Please upload an Excel file');

      const teacherId = await this.getTeacherProfileId(req.user!.id);

      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

      if (data.length === 0) throw new ValidationError('Excel file is empty');

      const results = {
        success: 0,
        updated: 0,
        failed: 0,
        errors: [] as any[],
        duplicates: 0,
        missing: [] as string[],
      };

      const getCell = (row: any, ...keys: string[]) => {
        const norm: Record<string, any> = {};
        for (const [k, v] of Object.entries(row)) {
          norm[String(k).toLowerCase().replace(/[\s_-]/g, '')] = v;
        }
        for (const key of keys) {
          if (norm[key] !== undefined && norm[key] !== null && String(norm[key]).trim() !== '') {
            return norm[key];
          }
        }
        return undefined;
      };

      for (const row of data) {
        const registerNumber = String(getCell(row, 'registernumber', 'regno', 'reg', 'rollnumber', 'rollno') || '').trim();
        const cgpa = parseFloat(String(getCell(row, 'cgpa', 'gpa') || ''));
        const semester = parseInt(String(getCell(row, 'semester', 'sem') || '1'), 10);
        const academicYear = String(
          getCell(row, 'academicyear', 'academicyr', 'ay') || new Date().getFullYear().toString()
        ).trim();

        if (!registerNumber || isNaN(cgpa)) {
          results.failed++;
          results.errors.push({ row, reason: `Invalid register number or CGPA (${row ? JSON.stringify(row) : ''})` });
          continue;
        }

        const student = await prisma.studentProfile.findUnique({
          where: { registerNumber },
        });

        if (!student) {
          results.failed++;
          results.missing.push(registerNumber);
          continue;
        }

        if (student.assignedTeacherId !== teacherId) {
          results.failed++;
          results.errors.push({ row, reason: `Not assigned to you (${registerNumber})` });
          continue;
        }

        const existing = await prisma.cGPAEntry.findUnique({
          where: {
            studentId_semester: { studentId: student.id, semester },
          },
        });

        await prisma.cGPAEntry.upsert({
          where: {
            studentId_semester: { studentId: student.id, semester },
          },
          create: {
            studentId: student.id,
            cgpa,
            semester,
            academicYear,
            uploadedById: req.user!.id,
          },
          update: {
            cgpa,
            academicYear,
            uploadedById: req.user!.id,
          },
        });

        if (existing) results.updated++;
        else results.success++;

        const latest = await prisma.cGPAEntry.findFirst({
          where: { studentId: student.id },
          orderBy: { semester: 'desc' },
          select: { cgpa: true },
        });

        await prisma.studentProfile.update({
          where: { id: student.id },
          data: { cgpa: latest?.cgpa ?? cgpa },
        });
      }

      const uploadRecord = await prisma.cGPAUpload.create({
        data: {
          uploadedById: req.user!.id,
          fileName: req.file.originalname,
          totalRows: data.length,
          successCount: results.success + results.updated,
          failureCount: results.failed,
          report: results,
        },
      });

      sendSuccess(res, { upload: uploadRecord, results });
    } catch (error) {
      next(error);
    }
  };

  getCGPATemplate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teacherId = await this.getTeacherProfileId(req.user!.id);

      const students = await prisma.studentProfile.findMany({
        where: { assignedTeacherId: teacherId },
        include: { user: { select: { name: true } } },
        orderBy: { registerNumber: 'asc' },
      });

      const rows = students.map((s) => ({
        RegisterNumber: s.registerNumber,
        Name: s.user.name,
        CGPA: '',
        Semester: '',
        AcademicYear: '',
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      ws['!cols'] = [
        { wch: 16 },
        { wch: 24 },
        { wch: 8 },
        { wch: 10 },
        { wch: 14 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'CGPA');

      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="cgpa-template-${new Date().toISOString().slice(0, 10)}.xlsx"`
      );
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  };

  downloadAssignedStudentsReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teacherId = await this.getTeacherProfileId(req.user!.id);

      const teacher = await prisma.teacherProfile.findUnique({
        where: { id: teacherId },
        include: { user: { select: { name: true, email: true } }, department: { select: { name: true, shortName: true } } },
      });
      if (!teacher) throw new NotFoundError('Teacher profile');

      const students = await prisma.studentProfile.findMany({
        where: { assignedTeacherId: teacherId },
        include: {
          user: { select: { name: true, email: true, phone: true } },
          department: { select: { name: true, shortName: true } },
          achievements: {
            where: { status: 'APPROVED' },
            include: { category: { select: { name: true, type: true } } },
            orderBy: { achievementDate: 'desc' },
          },
          studentBadges: { include: { badge: { select: { name: true } } } },
        },
        orderBy: { registerNumber: 'asc' },
      });

      const reportData: TeacherReportData = {
        teacherName: teacher.user.name,
        teacherEmail: teacher.user.email,
        departmentName: teacher.department.name,
        departmentShortName: teacher.department.shortName,
        students: students.map(s => ({
          id: s.id,
          registerNumber: s.registerNumber,
          name: s.user.name,
          email: s.user.email,
          phone: s.user.phone,
          departmentName: s.department.name,
          departmentShortName: s.department.shortName,
          year: s.year,
          section: s.section,
          cgpa: Number(s.cgpa),
          overallPoints: s.overallPoints,
          academicPoints: s.academicPoints,
          sportsPoints: s.sportsPoints,
          rank: s.rank,
          achievements: s.achievements.map(a => ({
            id: a.id,
            title: a.title,
            points: a.points,
            categoryName: a.category.name,
            categoryType: a.category.type,
            status: a.status,
            achievementDate: a.achievementDate,
          })),
          badges: s.studentBadges.map(sb => ({
            id: sb.badgeId,
            name: sb.badge.name,
            icon: '',
            category: '',
          })),
        })),
        generatedAt: new Date(),
      };

      const buffer = await generateProfessionalReport(reportData);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="student-performance-report-${teacher.department.shortName}-${new Date().toISOString().slice(0, 10)}.pdf"`
      );
      res.send(buffer);
    } catch (error) {
      next(error);
    }
  };

  getCGPAHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);

      const [uploads, total] = await Promise.all([
        prisma.cGPAUpload.findMany({
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: { uploadedBy: { select: { name: true } } },
        }),
        prisma.cGPAUpload.count(),
      ]);

      sendPaginated(res, uploads, total, page, limit);
    } catch (error) {
      next(error);
    }
  };

  getCGPAResults = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const upload = await prisma.cGPAUpload.findUnique({
        where: { id: req.params.uploadId as string },
        include: { uploadedBy: { select: { name: true } } },
      });

      if (!upload) throw new NotFoundError('Upload');

      sendSuccess(res, { upload });
    } catch (error) {
      next(error);
    }
  };

  private async recalculateRank(studentProfileId: string) {
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
      select: { departmentId: true, year: true },
    });

    if (!student) return;

    const peers = await prisma.studentProfile.findMany({
      where: {
        departmentId: student.departmentId,
        year: student.year,
      },
      orderBy: { overallPoints: 'desc' },
      select: { id: true },
    });

    for (let i = 0; i < peers.length; i++) {
      await prisma.studentProfile.update({
        where: { id: peers[i].id },
        data: { rank: i + 1 },
      });
    }
  }

  private async evaluateBadges(studentProfileId: string) {
    const student = await prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
      include: {
        achievements: { where: { status: 'APPROVED' } },
        studentBadges: true,
      },
    });

    if (!student) return;

    const earnedBadgeIds = student.studentBadges.map((sb) => sb.badgeId);
    const approvedCount = student.achievements.length;
    const totalPoints = student.overallPoints;

    const allBadges = await prisma.badge.findMany();

    const categoryAchievements: Record<string, number> = {};
    const categoryPoints: Record<string, number> = {};
    for (const a of student.achievements) {
      const cat = await prisma.achievementCategory.findUnique({ where: { id: a.categoryId } });
      if (cat) {
        categoryAchievements[cat.name] = (categoryAchievements[cat.name] || 0) + 1;
        categoryPoints[cat.type] = (categoryPoints[cat.type] || 0) + a.points;
      }
    }

    for (const badge of allBadges) {
      if (earnedBadgeIds.includes(badge.id)) continue;

      const criteria = badge.criteria as any;
      let earned = false;

      switch (criteria.type) {
        case 'min_achievements':
          earned = approvedCount >= (criteria.count || 0);
          if (criteria.category) {
            earned = (categoryAchievements[criteria.category] || 0) >= (criteria.count || 0);
          }
          break;
        case 'min_points':
          earned = totalPoints >= (criteria.points || 0);
          if (criteria.category) {
            earned = (categoryPoints[criteria.category] || 0) >= (criteria.points || 0);
          }
          break;
        case 'min_cgpa':
          earned = Number(student.cgpa) >= (criteria.value || 0);
          break;
        case 'specific_achievement':
          earned = student.achievements.some(
            (a) => a.title.toLowerCase().includes((criteria.keyword || '').toLowerCase())
          );
          break;
      }

      if (earned) {
        await prisma.studentBadge.create({
          data: { studentId: studentProfileId, badgeId: badge.id },
        });

        await prisma.notification.create({
          data: {
            userId: student.userId,
            title: 'New Badge Earned!',
            message: `You earned the "${badge.name}" badge!`,
            type: 'BADGE_EARNED',
            link: '/student/badges',
          },
        });
      }
    }
  }
}
