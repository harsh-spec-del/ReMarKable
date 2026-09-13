import PDFDocument from 'pdfkit';
import { COLORS, LAYOUT, FONT_SIZES, getContentWidth, getPageBottom, ensureSpace, drawRoundedRect, truncateText, formatNumber } from './constants';

type PDFKitDoc = InstanceType<typeof PDFDocument>;

export interface TableColumn {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'center' | 'right';
  format?: (value: any) => string;
}

export interface TableConfig {
  columns: TableColumn[];
  headerColor?: string;
  headerTextColor?: string;
  rowColors?: [string, string];
  borderColor?: string;
  fontSize?: number;
  rowHeight?: number;
  headerHeight?: number;
}

export function drawTable(
  doc: PDFKitDoc,
  config: TableConfig,
  data: any[],
  x: number,
  y: number,
  availableHeight?: number
): { nextY: number; pagesAdded: number } {
  const {
    columns,
    headerColor = COLORS.primary,
    headerTextColor = COLORS.white,
    rowColors = [COLORS.white, COLORS.gray50],
    borderColor = COLORS.gray200,
    fontSize = FONT_SIZES.tableBody,
    rowHeight = LAYOUT.tableRowHeight,
    headerHeight = LAYOUT.tableHeaderHeight,
  } = config;

  const pageWidth = getContentWidth(doc);
  const totalWidth = columns.reduce((sum, c) => sum + c.width, 0);
  const scale = totalWidth > pageWidth ? pageWidth / totalWidth : 1;
  const scaledColumns = columns.map(c => ({ ...c, width: c.width * scale }));
  const scaledTotalWidth = scaledColumns.reduce((sum, c) => sum + c.width, 0);
  const startX = x + (pageWidth - scaledTotalWidth) / 2;

  let cursorY = y;
  let pagesAdded = 0;
  const maxY = availableHeight || getPageBottom(doc) - LAYOUT.footerHeight;

  const drawHeader = (drawY: number) => {
    let colX = startX;
    drawRoundedRect(doc, startX, drawY, scaledTotalWidth, headerHeight, 0, headerColor);
    doc.font('Helvetica-Bold').fontSize(FONT_SIZES.tableHeader).fillColor(headerTextColor);

    scaledColumns.forEach((col) => {
      const textX = colX + 4;
      const textWidth = col.width - 8;
      doc.text(col.label, textX, drawY + (headerHeight - FONT_SIZES.tableHeader) / 2, {
        width: textWidth,
        align: col.align || 'left',
        ellipsis: true,
      });
      colX += col.width;
    });
  };

  const drawRow = (drawY: number, row: any, index: number) => {
    const bgColor = rowColors[index % 2];
    let colX = startX;

    drawRoundedRect(doc, startX, drawY, scaledTotalWidth, rowHeight, 0, bgColor);

    doc.font('Helvetica').fontSize(fontSize).fillColor(COLORS.gray800);

    scaledColumns.forEach((col) => {
      let value = row[col.key];
      if (col.format) value = col.format(value);
      else if (typeof value === 'number') value = formatNumber(value);
      else if (value === null || value === undefined) value = '—';
      else value = String(value);

      const textX = colX + 4;
      const textWidth = col.width - 8;
      doc.text(truncateText(value, Math.floor(textWidth / (fontSize * 0.55))), textX, drawY + (rowHeight - fontSize) / 2, {
        width: textWidth,
        align: col.align || 'left',
        ellipsis: true,
      });
      colX += col.width;
    });

    doc.strokeColor(borderColor).lineWidth(0.5);
    doc.moveTo(startX, drawY + rowHeight).lineTo(startX + scaledTotalWidth, drawY + rowHeight).stroke();
  };

  if (cursorY + headerHeight > maxY) {
    doc.addPage();
    cursorY = LAYOUT.contentStartY;
    pagesAdded++;
  }
  drawHeader(cursorY);
  cursorY += headerHeight;

  data.forEach((row, index) => {
    if (cursorY + rowHeight > maxY) {
      doc.addPage();
      cursorY = LAYOUT.contentStartY;
      pagesAdded++;
      drawHeader(cursorY);
      cursorY += headerHeight;
    }
    drawRow(cursorY, row, index);
    cursorY += rowHeight;
  });

  doc.strokeColor(borderColor).lineWidth(1);
  doc.moveTo(startX, cursorY).lineTo(startX + scaledTotalWidth, cursorY).stroke();

  return { nextY: cursorY + 8, pagesAdded };
}

export interface KPICardConfig {
  label: string;
  value: string;
  icon?: string;
  color: string;
  bgColor: string;
  width: number;
  height: number;
}

export function drawKPICards(
  doc: PDFKitDoc,
  cards: KPICardConfig[],
  x: number,
  y: number
): { nextY: number } {
  const gap = LAYOUT.kpiCardGap;
  const cardWidth = cards[0]?.width || (LAYOUT.contentWidth - gap * (cards.length - 1)) / cards.length;
  const cardHeight = LAYOUT.kpiCardHeight;
  const radius = 8;

  cards.forEach((card, i) => {
    const cardX = x + i * (cardWidth + gap);

    drawRoundedRect(doc, cardX, y, cardWidth, cardHeight, radius, card.bgColor, card.color, 1);

    doc.font('Helvetica-Bold').fontSize(18).fillColor(card.color).text(
      card.value,
      cardX + 16,
      y + 10,
      { width: cardWidth - 32, align: 'center' }
    );

    doc.font('Helvetica').fontSize(9).fillColor(COLORS.gray600).text(
      card.label,
      cardX + 16,
      y + 36,
      { width: cardWidth - 32, align: 'center' }
    );
  });

  return { nextY: y + cardHeight + LAYOUT.sectionGap };
}

export interface StudentCardConfig {
  student: {
    name: string;
    registerNumber: string;
    department: string;
    year: string;
    section?: string;
    cgpa: number;
    overallPoints: number;
    academicPoints: number;
    sportsPoints: number;
    rank: number | null;
    achievements: Array<{ title: string; points: number; category: string; status: string }>;
    badges: Array<{ name: string }>;
  };
  width: number;
}

export function drawStudentCard(
  doc: PDFKitDoc,
  config: StudentCardConfig,
  x: number,
  y: number
): { nextY: number } {
  const { student, width } = config;
  const padding = LAYOUT.cardPadding;
  const cardWidth = width - padding * 2;
  const innerX = x + padding;
  let cursorY = y + padding;
  const radius = 8;
  const bgColor = COLORS.gray50;
  const borderColor = COLORS.gray200;

  const status = getPerformanceStatus(student.cgpa);

  const sections = [
    { label: 'CGPA', value: student.cgpa.toFixed(2), color: COLORS.primary },
    { label: 'Total Points', value: formatNumber(student.overallPoints), color: COLORS.accent },
    { label: 'Academic', value: formatNumber(student.academicPoints), color: '#7c3aed' },
    { label: 'Sports', value: formatNumber(student.sportsPoints), color: COLORS.warning },
  ];

  const sectionWidth = (cardWidth - 24) / 4;
  const sectionHeight = 50;

  drawRoundedRect(doc, x, y, width, 0, radius, bgColor, borderColor, 1);

  doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.gray900).text(
    student.name,
    innerX,
    cursorY,
    { width: cardWidth - 100, ellipsis: true }
  );

  doc.font('Helvetica').fontSize(8).fillColor(COLORS.gray500).text(
    `Reg: ${student.registerNumber}  |  ${student.department}  |  ${student.year}${student.section ? ' - ' + student.section : ''}`,
    innerX,
    cursorY + 16,
    { width: cardWidth - 100, ellipsis: true }
  );

  if (student.rank) {
    doc.font('Helvetica-Bold').fontSize(10).fillColor(COLORS.primary).text(
      `#${student.rank}`,
      x + width - padding - 50,
      cursorY,
      { width: 48, align: 'right' }
    );
  }

  doc.font('Helvetica').fontSize(7).fillColor(status.color).text(
    status.label.toUpperCase(),
    x + width - padding - 50,
    cursorY + 14,
    { width: 48, align: 'right' }
  );

  cursorY += 40;

  sections.forEach((section, i) => {
    const secX = innerX + i * (sectionWidth + 8);
    drawRoundedRect(doc, secX, cursorY, sectionWidth, sectionHeight, 6, section.color + '15', section.color + '40', 0.5);
    doc.font('Helvetica-Bold').fontSize(14).fillColor(section.color).text(
      section.value,
      secX,
      cursorY + 8,
      { width: sectionWidth, align: 'center' }
    );
    doc.font('Helvetica').fontSize(7).fillColor(COLORS.gray600).text(
      section.label,
      secX,
      cursorY + 28,
      { width: sectionWidth, align: 'center' }
    );
  });

  cursorY += sectionHeight + 12;

  if (student.achievements.length > 0) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.gray700).text('Recent Achievements', innerX, cursorY);
    cursorY += 14;

    student.achievements.slice(0, 3).forEach((ach) => {
      const statusColor = getStatusColor(ach.status);
      drawRoundedRect(doc, innerX, cursorY, 8, 8, 2, statusColor);
      doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.gray700).text(
        truncateText(ach.title, 40),
        innerX + 12,
        cursorY - 1,
        { width: cardWidth - 14 }
      );
      doc.font('Helvetica').fontSize(7).fillColor(COLORS.gray500).text(
        `${ach.category}  •  +${ach.points} pts  •  ${ach.status}`,
        innerX + 12,
        cursorY + 10,
        { width: cardWidth - 14 }
      );
      cursorY += 22;
    });

    if (student.achievements.length > 3) {
      doc.font('Helvetica').fontSize(7).fillColor(COLORS.gray500).text(
        `+ ${student.achievements.length - 3} more...`,
        innerX + 12,
        cursorY,
        { width: cardWidth - 14 }
      );
      cursorY += 12;
    }
    cursorY += 6;
  }

  if (student.badges.length > 0) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.gray700).text('Badges Earned', innerX, cursorY);
    cursorY += 14;

    let badgeX = innerX;
    student.badges.slice(0, 6).forEach((badge, i) => {
      if (badgeX + 80 > innerX + cardWidth) {
        badgeX = innerX;
        cursorY += 20;
      }
      drawRoundedRect(doc, badgeX, cursorY, 76, 18, 4, COLORS.gray100, COLORS.gray200, 0.5);
      doc.font('Helvetica').fontSize(7).fillColor(COLORS.gray700).text(
        badge.name,
        badgeX + 4,
        cursorY + 5,
        { width: 68, align: 'center', ellipsis: true }
      );
      badgeX += 82;
    });
    cursorY += 24;
  }

  drawRoundedRect(doc, x, y, width, cursorY - y + padding, radius, bgColor, borderColor, 1);

  return { nextY: cursorY + padding + LAYOUT.sectionGap };
}

function getPerformanceStatus(cgpa: number): { label: string; color: string; bgColor: string } {
  if (cgpa >= 8.5) return { label: 'Excellent', color: COLORS.accent, bgColor: '#ecfdf5' };
  if (cgpa >= 7.0) return { label: 'Good', color: '#0891b2', bgColor: '#ecfeff' };
  if (cgpa >= 5.5) return { label: 'Average', color: COLORS.warning, bgColor: '#fffbeb' };
  return { label: 'Needs Attention', color: COLORS.danger, bgColor: '#fef2f2' };
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'APPROVED':
      return COLORS.accent;
    case 'PENDING':
      return COLORS.warning;
    case 'REJECTED':
      return COLORS.danger;
    default:
      return COLORS.gray500;
  }
}