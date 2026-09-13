import PDFDocument from 'pdfkit';
import { COLORS, LAYOUT, getContentWidth, checkPageBreak, drawRoundedRect } from './constants';

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface BarChartConfig {
  title: string;
  data: ChartDataPoint[];
  width: number;
  height: number;
  xLabel?: string;
  yLabel?: string;
  showValues?: boolean;
  maxValue?: number;
  horizontal?: boolean;
}

export function drawBarChart(doc: InstanceType<typeof PDFDocument>, config: BarChartConfig, x: number, y: number): void {
  const { title, data, width, height, horizontal = false, showValues = true, maxValue } = config;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2 - 20;
  const contentX = x + padding;
  const contentY = y + padding;
  const max = maxValue || Math.max(1, ...data.map(d => d.value));

  if (title) {
    doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.gray800).text(title, x, y, { width, align: 'center' });
  }

  if (horizontal) {
    drawHorizontalBarChart(doc, data, contentX, contentY, chartWidth, chartHeight, max, showValues);
  } else {
    drawVerticalBarChart(doc, data, contentX, contentY, chartWidth, chartHeight, max, showValues);
  }
}

function drawVerticalBarChart(
  doc: InstanceType<typeof PDFDocument>,
  data: ChartDataPoint[],
  x: number,
  y: number,
  width: number,
  height: number,
  maxValue: number,
  showValues: boolean
): void {
  const n = data.length;
  if (n === 0) return;

  const barWidth = Math.min(30, (width / n) * 0.65);
  const gap = (width - barWidth * n) / (n + 1);
  const baseY = y + height;

  doc.strokeColor(COLORS.gray200).lineWidth(0.5);
  doc.moveTo(x, baseY).lineTo(x + width, baseY).stroke();

  const numTicks = 5;
  doc.font('Helvetica').fontSize(7).fillColor(COLORS.gray500);
  for (let i = 0; i <= numTicks; i++) {
    const val = Math.round((maxValue / numTicks) * i);
    const tickY = baseY - (height / numTicks) * i;
    doc.moveTo(x - 4, tickY).lineTo(x, tickY).stroke();
    doc.text(String(val), x - 38, tickY - 3, { width: 34, align: 'right' });
  }

  data.forEach((d, i) => {
    const barX = x + gap + i * (barWidth + gap);
    const barHeight = (d.value / maxValue) * height;
    const barColor = d.color || COLORS.primary;

    drawRoundedRect(doc, barX, baseY - barHeight, barWidth, barHeight, 3, barColor);

    if (showValues && barHeight > 16) {
      doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.white).text(
        formatNumber(d.value),
        barX,
        baseY - barHeight + 4,
        { width: barWidth, align: 'center' }
      );
    } else if (showValues) {
      doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.gray800).text(
        formatNumber(d.value),
        barX,
        baseY - barHeight - 14,
        { width: barWidth, align: 'center' }
      );
    }

    doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.gray600).text(
      truncateText(d.label, 12),
      barX - 2,
      baseY + 4,
      { width: barWidth + 4, align: 'center' }
    );
  });
}

function drawHorizontalBarChart(
  doc: InstanceType<typeof PDFDocument>,
  data: ChartDataPoint[],
  x: number,
  y: number,
  width: number,
  height: number,
  maxValue: number,
  showValues: boolean
): void {
  const n = data.length;
  if (n === 0) return;

  const barHeight = Math.min(24, (height / n) * 0.7);
  const gap = (height - barHeight * n) / (n + 1);
  const labelWidth = 80;

  doc.font('Helvetica').fontSize(8).fillColor(COLORS.gray700);

  data.forEach((d, i) => {
    const barY = y + gap + i * (barHeight + gap);
    const barWidth = (d.value / maxValue) * (width - labelWidth);
    const barColor = d.color || COLORS.primary;

    doc.text(truncateText(d.label, 18), x - labelWidth + 4, barY + (barHeight - 8) / 2, {
      width: labelWidth - 8,
      align: 'right',
    });

    drawRoundedRect(doc, x, barY, barWidth, barHeight, 2, barColor);

    if (showValues) {
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor(COLORS.gray800).text(
        formatNumber(d.value),
        x + barWidth + 6,
        barY + (barHeight - 8) / 2,
        { width: 50, align: 'left' }
      );
    }
  });
}

export interface PieChartConfig {
  title: string;
  data: ChartDataPoint[];
  width: number;
  height: number;
  radius?: number;
}

export function drawPieChart(doc: InstanceType<typeof PDFDocument>, config: PieChartConfig, x: number, y: number): void {
  const { title, data, width, height, radius: r } = config;
  const centerX = x + width / 2;
  const centerY = y + height / 2 + 10;
  const radius = r || Math.min(width, height) / 2 - 15;

  if (title) {
    doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.gray800).text(title, x, y, { width, align: 'center' });
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return;

  let currentAngle = -Math.PI / 2;
  const d: any = doc; // Cast to any for arc method not in types

  data.forEach((point, i) => {
    const sliceAngle = (point.value / total) * 2 * Math.PI;
    const color = point.color || getDefaultColor(i);

    // Build pie slice path using path API
    const d: any = doc; // Cast to any for arc method not in types
    doc.moveTo(centerX, centerY);
    d.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle, false);
    doc.lineTo(centerX, centerY);
    doc.closePath();
    doc.fillColor(color).fill();

    if (sliceAngle > 0.3) {
      const midAngle = currentAngle + sliceAngle / 2;
      const labelRadius = radius * 0.6;
      const labelX = centerX + Math.cos(midAngle) * labelRadius;
      const labelY = centerY + Math.sin(midAngle) * labelRadius;

      const percentage = ((d.value / total) * 100).toFixed(1);
      doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.white).text(
        `${percentage}%`,
        labelX - 18,
        labelY - 4,
        { width: 36, align: 'center' }
      );
    }

    currentAngle += sliceAngle;
  });

  const legendY = y + height + 5;
  let legendX = x + (width - data.reduce((w, d) => w + (d.label.length * 5.5 + 24), 0)) / 2;

  data.forEach((d, i) => {
    const color = d.color || getDefaultColor(i);
    drawRoundedRect(doc, legendX, legendY, 10, 10, 2, color);
    doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.gray600).text(
      d.label,
      legendX + 14,
      legendY - 1,
      { width: d.label.length * 5.5 + 10 }
    );
    legendX += d.label.length * 5.5 + 24;
  });
}

function getDefaultColor(index: number): string {
  const colors = [COLORS.primary, COLORS.accent, COLORS.warning, COLORS.danger, COLORS.primaryLight, '#7c3aed', '#ec4899'];
  return colors[index % colors.length];
}

export interface ProgressBarConfig {
  label: string;
  value: number;
  maxValue: number;
  width: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
}

export function drawProgressBar(
  doc: InstanceType<typeof PDFDocument>,
  config: ProgressBarConfig,
  x: number,
  y: number
): { nextY: number } {
  const { label, value, maxValue, width, height = 10, color = COLORS.primary, backgroundColor = COLORS.gray200, showPercentage = true } = config;
  const percentage = maxValue > 0 ? Math.min(1, value / maxValue) : 0;
  const filledWidth = width * percentage;

  doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.gray700).text(label, x, y, { width: 80, align: 'left' });

  const barX = x + 85;
  const barY = y + 1;

  drawRoundedRect(doc, barX, barY, width - 85, height, height / 2, backgroundColor);

  if (filledWidth > 0) {
    drawRoundedRect(doc, barX, barY, filledWidth, height, height / 2, color);
  }

  if (showPercentage) {
    doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.gray600).text(
      `${(percentage * 100).toFixed(0)}%`,
      barX + width - 85 + 6,
      barY - 1,
      { width: 40, align: 'left' }
    );
  }

  return { nextY: y + height + 6 };
}

export interface DistributionChartConfig {
  title: string;
  data: Array<{ label: string; value: number; color: string }>;
  width: number;
  height: number;
}

export function drawDistributionChart(
  doc: InstanceType<typeof PDFDocument>,
  config: DistributionChartConfig,
  x: number,
  y: number
): void {
  const { title, data, width, height } = config;
  const barHeight = 18;
  const gap = 8;
  const labelWidth = 70;
  const maxValue = Math.max(1, ...data.map(d => d.value));
  const barAreaWidth = width - labelWidth - 20;

  doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.gray800).text(title, x, y, { width, align: 'left' });

  let currentY = y + 22;

  data.forEach((d) => {
    const barWidth = (d.value / maxValue) * barAreaWidth;

    doc.font('Helvetica').fontSize(8).fillColor(COLORS.gray700).text(
      d.label,
      x,
      currentY + (barHeight - 8) / 2,
      { width: labelWidth, align: 'right' }
    );

    drawRoundedRect(doc, x + labelWidth + 8, currentY, barWidth, barHeight, barHeight / 2, d.color);

    doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.white).text(
      formatNumber(d.value),
      x + labelWidth + 8 + 6,
      currentY + (barHeight - 8) / 2,
      { width: barWidth - 12, align: 'left' }
    );

    currentY += barHeight + gap;
  });
}

function formatNumber(num: number): string {
  return Math.round(num).toLocaleString();
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}