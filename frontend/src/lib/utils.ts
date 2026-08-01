import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatPoints(points: number): string {
  return new Intl.NumberFormat('en-US').format(points);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'APPROVED':
      return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-400';
    case 'REJECTED':
      return 'text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400';
    case 'PENDING':
      return 'text-amber-600 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-400';
    default:
      return 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400';
  }
}

export function getFileIcon(fileType: string): string {
  if (fileType.includes('pdf')) return 'file-text';
  if (fileType.includes('word') || fileType.includes('document')) return 'file-text';
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'presentation';
  if (fileType.includes('zip') || fileType.includes('rar')) return 'archive';
  if (fileType.includes('image') || fileType.includes('png') || fileType.includes('jpeg') || fileType.includes('jpg')) return 'image';
  if (fileType.includes('video') || fileType.includes('mp4')) return 'video';
  return 'file';
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function categoryLabel(category?: { name?: string; parent?: { name?: string } | null } | null): string {
  if (!category) return '—';
  if (category.parent?.name) return `${category.parent.name} › ${category.name}`;
  return category.name || '—';
}
