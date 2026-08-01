import { PageShell } from '@/components/layout/PageShell';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <PageShell requiredRole="STUDENT">{children}</PageShell>;
}
