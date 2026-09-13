import PDFDocument from 'pdfkit';
import { TeacherReportData, PerformanceMetrics, PerformanceDistribution } from './reportTypes';
import {
  COLORS, LAYOUT, FONT_SIZES, getContentWidth, getPageBottom, getPageTop,
  ensureSpace, drawRoundedRect, truncateText, formatNumber, getPerformanceStatus
} from './constants';
import { drawBarChart, drawPieChart, drawProgressBar, drawDistributionChart } from './charts';
import { drawTable, drawKPICards, drawStudentCard, TableColumn } from './tables';

type PDFKitDoc = InstanceType<typeof PDFDocument>;

export class ProfessionalReportGenerator {
  private doc: PDFKitDoc;
  private data: TeacherReportData;
  private metrics: PerformanceMetrics;
  private distribution: PerformanceDistribution;
  private pages: number = 1;

  constructor(data: TeacherReportData) {
    this.data = data;
    this.metrics = this.calculateMetrics();
    this.distribution = this.calculateDistribution();
    this.doc = new PDFDocument({
      size: LAYOUT.pageSize,
      margin: LAYOUT.margin,
      bufferPages: true,
      info: {
        Title: 'Student Performance Report',
        Author: data.teacherName,
        Subject: 'Academic Performance Analytics',
        Keywords: 'education, analytics, performance, report',
        CreationDate: new Date(),
      },
    });
  }

  private calculateMetrics(): PerformanceMetrics {
    const { students } = this.data;
    const totalStudents = students.length;
    const averageCgpa = totalStudents > 0
      ? students.reduce((sum, s) => sum + s.cgpa, 0) / totalStudents
      : 0;
    const averagePoints = totalStudents > 0
      ? students.reduce((sum, s) => sum + s.overallPoints, 0) / totalStudents
      : 0;
    const allAchievements = students.flatMap(s => s.achievements);
    const totalAchievements = allAchievements.length;
    const approvedAchievements = allAchievements.filter(a => a.status === 'APPROVED').length;
    const pendingAchievements = allAchievements.filter(a => a.status === 'PENDING').length;
    const rejectedAchievements = allAchievements.filter(a => a.status === 'REJECTED').length;
    const totalBadges = students.reduce((sum, s) => sum + s.badges.length, 0);
    const avgAchievementsPerStudent = totalStudents > 0 ? totalAchievements / totalStudents : 0;

    return {
      totalStudents,
      averageCgpa,
      averagePoints,
      totalAchievements,
      approvedAchievements,
      pendingAchievements,
      rejectedAchievements,
      totalBadges,
      avgAchievementsPerStudent,
      approvalRate: totalAchievements > 0 ? ((approvedAchievements / totalAchievements) * 100).toFixed(1) : '0',
    };
  }

  private calculateDistribution(): PerformanceDistribution {
    const { students } = this.data;
    return {
      excellent: students.filter(s => s.cgpa >= 8.5).length,
      good: students.filter(s => s.cgpa >= 7.0 && s.cgpa < 8.5).length,
      average: students.filter(s => s.cgpa >= 5.5 && s.cgpa < 7.0).length,
      needsAttention: students.filter(s => s.cgpa < 5.5).length,
    };
  }

  public async generate(): Promise<Buffer> {
    const chunks: Buffer[] = [];
    this.doc.on('data', (chunk: Buffer) => chunks.push(chunk));

    await new Promise<void>((resolve, reject) => {
      this.doc.on('end', resolve);
      this.doc.on('error', reject);

      this.buildReport();
      this.doc.end();
    });

    return Buffer.concat(chunks);
  }

  private buildReport(): void {
    this.drawCoverPage();
    this.doc.addPage();
    this.pages++;

    this.drawExecutiveSummary();
    this.drawPerformanceAnalytics();
    this.drawStudentPerformanceTable();

    if (this.data.students.length <= 15) {
      this.doc.addPage();
      this.pages++;
      this.drawIndividualStudentProfiles();
    }

    this.addPageNumbers();
  }

  private drawCoverPage(): void {
    const { doc } = this;
    const { data } = this;
    const pageWidth = getContentWidth(doc);
    const centerX = LAYOUT.margin + pageWidth / 2;

    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.gray50);

    doc.rect(0, 0, doc.page.width, 280).fill(COLORS.primary);

    doc.fillColor(COLORS.white).font('Helvetica-Bold').fontSize(14).text(
      'ReMarKable',
      LAYOUT.margin,
      60,
      { align: 'left' }
    );

    doc.font('Helvetica').fontSize(10).fillColor(COLORS.primaryLight).text(
      'Education Analytics Platform',
      LAYOUT.margin,
      80,
      { align: 'left' }
    );

    doc.font('Helvetica-Bold').fontSize(32).fillColor(COLORS.white).text(
      'Student Performance Report',
      LAYOUT.margin,
      130,
      { width: pageWidth, align: 'left' }
    );

    doc.font('Helvetica').fontSize(13).fillColor(COLORS.primaryLight).text(
      `Prepared for ${data.teacherName}`,
      LAYOUT.margin,
      185,
      { width: pageWidth, align: 'left' }
    );

    doc.font('Helvetica').fontSize(11).fillColor(COLORS.gray300).text(
      `${data.departmentName}  •  ${data.generatedAt.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
      LAYOUT.margin,
      210,
      { width: pageWidth, align: 'left' }
    );

    doc.font('Helvetica').fontSize(10).fillColor(COLORS.gray400).text(
      `Report generated on ${data.generatedAt.toLocaleString('en-IN')}`,
      LAYOUT.margin,
      235,
      { width: pageWidth, align: 'left' }
    );

    const statsY = 320;
    const statCards = [
      { label: 'Assigned Students', value: String(this.metrics.totalStudents), color: COLORS.primary, bg: COLORS.primary + '15' },
      { label: 'Average CGPA', value: this.metrics.averageCgpa.toFixed(2), color: COLORS.accent, bg: COLORS.accent + '15' },
      { label: 'Total Achievements', value: String(this.metrics.totalAchievements), color: COLORS.warning, bg: COLORS.warning + '15' },
      { label: 'Badges Awarded', value: String(this.metrics.totalBadges), color: '#7c3aed', bg: '#7c3aed15' },
    ];

    const cardWidth = (pageWidth - 36) / 4;
    statCards.forEach((card, i) => {
      const x = LAYOUT.margin + i * (cardWidth + 12);
      drawRoundedRect(doc, x, statsY, cardWidth, 80, 10, card.bg, card.color + '40', 1);
      doc.font('Helvetica-Bold').fontSize(22).fillColor(card.color).text(card.value, x, statsY + 16, { width: cardWidth, align: 'center' });
      doc.font('Helvetica').fontSize(9).fillColor(COLORS.gray600).text(card.label, x, statsY + 50, { width: cardWidth, align: 'center' });
    });

    const distY = statsY + 110;
    doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.gray800).text('Performance Distribution', LAYOUT.margin, distY);

    const distData = [
      { label: 'Excellent (≥8.5)', value: this.distribution.excellent, color: COLORS.accent },
      { label: 'Good (7.0–8.4)', value: this.distribution.good, color: '#0891b2' },
      { label: 'Average (5.5–6.9)', value: this.distribution.average, color: COLORS.warning },
      { label: 'Needs Attention (<5.5)', value: this.distribution.needsAttention, color: COLORS.danger },
    ];

    drawDistributionChart(doc, {
      title: '',
      data: distData,
      width: pageWidth,
      height: 120,
    }, LAYOUT.margin, distY + 20);

    doc.font('Helvetica-Oblique').fontSize(9).fillColor(COLORS.gray500).text(
      'Confidential — For authorized personnel only',
      LAYOUT.margin,
      doc.page.height - 60,
      { width: pageWidth, align: 'center' }
    );
  }

  private drawExecutiveSummary(): void {
    const { doc } = this;
    const pageWidth = getContentWidth(doc);

    this.drawPageHeader('Executive Summary');

    const summaryCards: Array<{ label: string; value: string; color: string; bgColor: string }> = [
      { label: 'Total Students', value: String(this.metrics.totalStudents), color: COLORS.primary, bgColor: '#eff6ff' },
      { label: 'Average CGPA', value: this.metrics.averageCgpa.toFixed(2), color: COLORS.accent, bgColor: '#ecfdf5' },
      { label: 'Avg. Points / Student', value: formatNumber(this.metrics.averagePoints), color: '#7c3aed', bgColor: '#f5f3ff' },
      { label: 'Approval Rate', value: this.metrics.totalAchievements > 0
        ? `${((this.metrics.approvedAchievements / this.metrics.totalAchievements) * 100).toFixed(1)}%`
        : 'N/A', color: COLORS.warning, bgColor: '#fffbeb' },
    ];

    drawKPICards(doc, summaryCards.map(c => ({
      ...c,
      width: (pageWidth - 36) / 4,
      height: LAYOUT.kpiCardHeight,
    })), LAYOUT.margin, doc.y);

    ensureSpace(doc, 180);

    doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.gray800).text('Achievement Overview', LAYOUT.margin, doc.y);
    doc.moveDown(1.5);

    const achData = [
      { label: 'Approved', value: this.metrics.approvedAchievements, color: COLORS.accent },
      { label: 'Pending', value: this.metrics.pendingAchievements, color: COLORS.warning },
      { label: 'Rejected', value: this.metrics.rejectedAchievements, color: COLORS.danger },
    ].filter(d => d.value > 0);

    if (achData.length > 0) {
      drawPieChart(doc, {
        title: 'Achievement Status Distribution',
        data: achData,
        width: pageWidth / 2 - 20,
        height: 200,
        radius: 70,
      }, LAYOUT.margin, doc.y);

      const pointsByType = this.data.students.flatMap(s => s.achievements).reduce((acc, a) => {
        const type = a.categoryType || 'OTHER';
        acc[type] = (acc[type] || 0) + a.points;
        return acc;
      }, {} as Record<string, number>);

      const typeData = Object.entries(pointsByType).map(([type, points]) => ({
        label: type,
        value: points,
        color: type === 'ACADEMIC' ? COLORS.primary : type === 'SPORTS' ? COLORS.warning : '#7c3aed',
      }));

      drawBarChart(doc, {
        title: 'Points by Category',
        data: typeData,
        width: pageWidth / 2 - 20,
        height: 200,
        showValues: true,
      }, LAYOUT.margin + pageWidth / 2 + 20, doc.y);
    }

    doc.y += 220;
    ensureSpace(doc, 80);

    doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.gray800).text('Key Insights', LAYOUT.margin, doc.y);
    doc.moveDown(1);

    const insights = this.generateInsights();
    insights.forEach((insight, i) => {
      ensureSpace(doc, 30);
      drawRoundedRect(doc, LAYOUT.margin, doc.y, pageWidth, 28, 6, COLORS.gray50, COLORS.gray200, 0.5);
      doc.font('Helvetica-Bold').fontSize(10).fillColor(COLORS.gray800).text(`${i + 1}. `, LAYOUT.margin + 12, doc.y + 8);
      doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.gray700).text(insight, LAYOUT.margin + 32, doc.y + 8, { width: pageWidth - 50 });
      doc.y += 28 + 8;
    });
  }

  private generateInsights(): string[] {
    const { metrics, distribution, data } = this;
    const insights: string[] = [];

    if (distribution.excellent > 0) {
      insights.push(`${distribution.excellent} student(s) achieved Excellent performance (CGPA ≥ 8.5).`);
    }
    if (distribution.needsAttention > 0) {
      insights.push(`${distribution.needsAttention} student(s) require attention (CGPA < 5.5) — consider targeted support.`);
    }
    if (metrics.totalAchievements > 0) {
      const rate = (metrics.approvedAchievements / metrics.totalAchievements) * 100;
      insights.push(`Achievement approval rate is ${rate.toFixed(1)}% (${metrics.approvedAchievements}/${metrics.totalAchievements} approved).`);
    }
    if (metrics.avgAchievementsPerStudent < 2) {
      insights.push('Average achievements per student is low — encourage more participation in co-curricular activities.');
    }

    const topStudent = data.students[0];
    if (topStudent) {
      insights.push(`Top performer: ${topStudent.name} (${topStudent.registerNumber}) with ${topStudent.overallPoints} points and CGPA ${topStudent.cgpa.toFixed(2)}.`);
    }

    const deptCounts = data.students.reduce((acc, s) => {
      acc[s.departmentShortName] = (acc[s.departmentShortName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topDept = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0];
    if (topDept) {
      insights.push(`Largest group from ${topDept[0]} with ${topDept[1]} assigned student(s).`);
    }

    return insights.slice(0, 5);
  }

  private drawPerformanceAnalytics(): void {
    const { doc } = this;
    const pageWidth = getContentWidth(doc);

    this.drawSectionHeader('Performance Analytics');

    ensureSpace(doc, 160);

    const cgpaData = this.data.students
      .map(s => ({ label: truncateText(s.name, 14), value: s.cgpa * 10, color: getPerformanceStatus(s.cgpa).color }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);

    drawBarChart(doc, {
      title: 'CGPA by Student (×10 scale)',
      data: cgpaData,
      width: pageWidth,
      height: 180,
      showValues: true,
      maxValue: 100,
    }, LAYOUT.margin, doc.y);

    doc.y += 190;
    ensureSpace(doc, 160);

    const pointsData = this.data.students
      .map(s => ({ label: truncateText(s.name, 14), value: s.overallPoints, color: COLORS.primary }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);

    drawBarChart(doc, {
      title: 'Total Points by Student',
      data: pointsData,
      width: pageWidth,
      height: 180,
      showValues: true,
    }, LAYOUT.margin, doc.y);

    doc.y += 190;
    ensureSpace(doc, 140);

    const yearDist = ['FIRST', 'SECOND', 'THIRD', 'FOURTH'].map(year => {
      const students = this.data.students.filter(s => s.year === year);
      const avg = students.length > 0
        ? students.reduce((sum, s) => sum + s.cgpa, 0) / students.length
        : 0;
      return { label: `Year ${year.charAt(0)}`, value: Math.round(avg * 100) / 100, color: COLORS.primary };
    }).filter(d => d.value > 0);

    if (yearDist.length > 0) {
      drawBarChart(doc, {
        title: 'Average CGPA by Year',
        data: yearDist,
        width: pageWidth / 2 - 20,
        height: 160,
        showValues: true,
        maxValue: 10,
      }, LAYOUT.margin, doc.y);

      const deptDist = [...new Set(this.data.students.map(s => s.departmentShortName))]
        .map(dept => {
          const students = this.data.students.filter(s => s.departmentShortName === dept);
          const avg = students.reduce((sum, s) => sum + s.cgpa, 0) / students.length;
          return { label: dept, value: Math.round(avg * 100) / 100, color: COLORS.accent };
        });

      drawBarChart(doc, {
        title: 'Average CGPA by Department',
        data: deptDist,
        width: pageWidth / 2 - 20,
        height: 160,
        showValues: true,
        maxValue: 10,
      }, LAYOUT.margin + pageWidth / 2 + 20, doc.y);
    }
  }

  private drawStudentPerformanceTable(): void {
    const { doc } = this;
    const pageWidth = getContentWidth(doc);

    this.drawSectionHeader('Student Performance Summary');

    ensureSpace(doc, 60);

    const columns: TableColumn[] = [
      { key: 'rank', label: '#', width: 35, align: 'center' },
      { key: 'registerNumber', label: 'Reg. No.', width: 80, align: 'center' },
      { key: 'name', label: 'Student Name', width: 130, align: 'left' },
      { key: 'department', label: 'Dept', width: 50, align: 'center' },
      { key: 'year', label: 'Year', width: 45, align: 'center' },
      { key: 'cgpa', label: 'CGPA', width: 50, align: 'center', format: (v) => typeof v === 'number' ? v.toFixed(2) : v },
      { key: 'overallPoints', label: 'Points', width: 55, align: 'center', format: formatNumber },
      { key: 'academicPoints', label: 'Acad.', width: 45, align: 'center', format: formatNumber },
      { key: 'sportsPoints', label: 'Sports', width: 45, align: 'center', format: formatNumber },
      { key: 'achievements', label: 'Ach.', width: 35, align: 'center' },
      { key: 'badges', label: 'Badges', width: 40, align: 'center' },
      { key: 'status', label: 'Status', width: 85, align: 'center' },
    ];

    const tableData = this.data.students.map((s, i) => {
      const status = getPerformanceStatus(s.cgpa);
      return {
        rank: s.rank || i + 1,
        registerNumber: s.registerNumber,
        name: s.name,
        department: s.departmentShortName,
        year: s.year.charAt(0),
        cgpa: s.cgpa,
        overallPoints: s.overallPoints,
        academicPoints: s.academicPoints,
        sportsPoints: s.sportsPoints,
        achievements: s.achievements.length,
        badges: s.badges.length,
        status: status.label,
      };
    });

    drawTable(doc, {
      columns,
      headerColor: COLORS.primary,
      headerTextColor: COLORS.white,
      rowColors: [COLORS.white, COLORS.gray50],
      borderColor: COLORS.gray200,
      fontSize: FONT_SIZES.tableBody,
      rowHeight: LAYOUT.tableRowHeight,
      headerHeight: LAYOUT.tableHeaderHeight,
    }, tableData, LAYOUT.margin, doc.y);
  }

  private drawIndividualStudentProfiles(): void {
    const { doc } = this;
    const pageWidth = getContentWidth(doc);

    this.drawSectionHeader('Individual Student Profiles');

    this.data.students.forEach((student, index) => {
      ensureSpace(doc, 200);

      drawStudentCard(doc, {
        student: {
          name: student.name,
          registerNumber: student.registerNumber,
          department: student.departmentName,
          year: student.year,
          section: student.section || undefined,
          cgpa: student.cgpa,
          overallPoints: student.overallPoints,
          academicPoints: student.academicPoints,
          sportsPoints: student.sportsPoints,
          rank: student.rank,
          achievements: student.achievements.map(a => ({
            title: a.title,
            points: a.points,
            category: a.categoryName,
            status: a.status,
          })),
          badges: student.badges.map(b => ({ name: b.name })),
        },
        width: pageWidth,
      }, LAYOUT.margin, doc.y);

      if (index < this.data.students.length - 1) {
        doc.y += 10;
      }
    });
  }

  private drawPageHeader(title: string): void {
    const { doc } = this;
    const pageWidth = getContentWidth(doc);

    doc.rect(LAYOUT.margin, LAYOUT.margin - 10, pageWidth, 2).fill(COLORS.primary);
    doc.font('Helvetica-Bold').fontSize(16).fillColor(COLORS.gray900).text(title, LAYOUT.margin, LAYOUT.margin + 8);
    doc.moveDown(1.5);
  }

  private drawSectionHeader(title: string): void {
    const { doc } = this;
    const pageWidth = getContentWidth(doc);

    ensureSpace(doc, 60);

    doc.rect(LAYOUT.margin, doc.y, pageWidth, 2).fill(COLORS.gray200);
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').fontSize(14).fillColor(COLORS.gray800).text(title, LAYOUT.margin, doc.y);
    doc.moveDown(1);
  }

  private addPageNumbers(): void {
    const { doc } = this;
    const pageCount = doc.bufferedPageRange().count;

    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      const pageWidth = getContentWidth(doc);

      doc.strokeColor(COLORS.gray200).lineWidth(0.5);
      doc.moveTo(LAYOUT.margin, doc.page.height - LAYOUT.footerHeight).lineTo(LAYOUT.margin + pageWidth, doc.page.height - LAYOUT.footerHeight).stroke();

      doc.font('Helvetica').fontSize(8).fillColor(COLORS.gray500).text(
        `Student Performance Report  •  ${this.data.teacherName}  •  ${this.data.departmentShortName}`,
        LAYOUT.margin,
        doc.page.height - LAYOUT.footerHeight + 8,
        { width: pageWidth / 2, align: 'left' }
      );

      doc.font('Helvetica').fontSize(8).fillColor(COLORS.gray500).text(
        `Page ${i + 1} of ${pageCount}  •  ${this.data.generatedAt.toLocaleDateString('en-IN')}`,
        LAYOUT.margin + pageWidth / 2,
        doc.page.height - LAYOUT.footerHeight + 8,
        { width: pageWidth / 2, align: 'right' }
      );
    }
  }
}

export async function generateProfessionalReport(data: TeacherReportData): Promise<Buffer> {
  const generator = new ProfessionalReportGenerator(data);
  return generator.generate();
}