'use client';

import { useAuthStore } from '@/store/authStore';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SkeletonCard } from '@/components/ui/Skeleton';

interface PageShellProps {
  children: React.ReactNode;
  requiredRole?: 'STUDENT' | 'TEACHER' | 'ADMIN';
}

export function PageShell({ children, requiredRole }: PageShellProps) {
  const { user, isLoading, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
    if (!isLoading && requiredRole && user?.role !== requiredRole) {
      router.push(`/${user?.role?.toLowerCase()}/dashboard`);
    }
  }, [isLoading, isAuthenticated, user, requiredRole, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-page-bg dark:bg-[#0a0a0b]">
        <div className="space-y-4 w-full max-w-md px-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  return (
    <div className="flex h-screen bg-page-bg dark:bg-[#0a0a0b]">
      <Sidebar role={user.role} />
      <div className="flex-1 flex flex-col lg:ml-64">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
