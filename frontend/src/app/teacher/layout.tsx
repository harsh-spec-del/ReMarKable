import { PageShell } from '@/components/layout/PageShell';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <PageShell requiredRole="TEACHER">{children}</PageShell>;
}
