import PDFDocument from 'pdfkit';

export const COLORS = {
  primary: '#1e3a8a',
  primaryLight: '#3b82f6',
  secondary: '#0f172a',
  accent: '#059669',
  accentLight: '#10b981',
  warning: '#d97706',
  danger: '#dc2626',
  gray50: '#f8fafc',
  gray100: '#f1f5f9',
  gray200: '#e2e8f0',
  gray300: '#cbd5e1',
  gray400: '#94a3b8',
  gray500: '#64748b',
  gray600: '#475569',
  gray700: '#334155',
  gray800: '#1e293b',
  gray900: '#0f172a',
  white: '#ffffff',
} as const;

export const FONTS = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  oblique: 'Helvetica-Oblique',
  boldOblique: 'Helvetica-BoldOblique',
} as const;

export const FONT_SIZES = {
  title: 24,
  subtitle: 16,
  heading: 14,
  subheading: 12,
  body: 10,
  small: 9,
  tiny: 8,
  tableHeader: 9,
  tableBody: 8.5,
} as const;

export const LAYOUT = {
  pageSize: 'A4' as const,
  margin: 50,
  headerHeight: 80,
  footerHeight: 40,
  contentWidth: 495,
  contentStartY: 100,
  kpiCardHeight: 60,
  kpiCardGap: 12,
  sectionGap: 24,
  cardPadding: 16,
  tableRowHeight: 22,
  tableHeaderHeight: 24,
} as const;

export function getContentWidth(doc: PDFKit.PDFDocument): number {
  return doc.page.width - doc.page.margins.left - doc.page.margins.right;
}

export function getContentHeight(doc: PDFKit.PDFDocument): number {
  return doc.page.height - doc.page.margins.top - doc.page.margins.bottom;
}

export function getPageBottom(doc: PDFKit.PDFDocument): number {
  return doc.page.height - doc.page.margins.bottom;
}

export function getPageTop(doc: PDFKit.PDFDocument): number {
  return doc.page.margins.top;
}

export function checkPageBreak(doc: PDFKit.PDFDocument, requiredHeight: number): boolean {
  const availableSpace = getPageBottom(doc) - doc.y - LAYOUT.footerHeight;
  return availableSpace < requiredHeight;
}

export function ensureSpace(doc: PDFKit.PDFDocument, requiredHeight: number): void {
  if (checkPageBreak(doc, requiredHeight)) {
    doc.addPage();
  }
}

export function drawRoundedRect(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fillColor?: string,
  strokeColor?: string,
  lineWidth?: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  doc.moveTo(x + r, y)
    .lineTo(x + width - r, y)
    .quadraticCurveTo(x + width, y, x + width, y + r)
    .lineTo(x + width, y + height - r)
    .quadraticCurveTo(x + width, y + height, x + width - r, y + height)
    .lineTo(x + r, y + height)
    .quadraticCurveTo(x, y + height, x, y + height - r)
    .lineTo(x, y + r)
    .quadraticCurveTo(x, y, x + r, y)
    .closePath();

  if (fillColor) {
    doc.fillColor(fillColor).fill();
  }
  if (strokeColor) {
    doc.strokeColor(strokeColor).lineWidth(lineWidth || 1).stroke();
  }
}

export function formatNumber(num: number, decimals = 0): string {
  if (decimals > 0) {
    return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return Math.round(num).toLocaleString();
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export function getPerformanceStatus(cgpa: number): { label: string; color: string; bgColor: string } {
  if (cgpa >= 8.5) return { label: 'Excellent', color: COLORS.accent, bgColor: '#ecfdf5' };
  if (cgpa >= 7.0) return { label: 'Good', color: '#0891b2', bgColor: '#ecfeff' };
  if (cgpa >= 5.5) return { label: 'Average', color: COLORS.warning, bgColor: '#fffbeb' };
  return { label: 'Needs Attention', color: COLORS.danger, bgColor: '#fef2f2' };
}

export function getStatusColor(status: string): string {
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