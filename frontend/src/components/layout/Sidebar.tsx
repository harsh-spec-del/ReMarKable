'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import {
  LayoutDashboard, Trophy, Award, Bell, User, BadgeCheck,
  Menu, X, ChevronLeft, FileCheck, Users, BarChart3,
  Upload, Settings, Shield, GraduationCap, LogOut, Download, Loader2, Mail,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  role: 'STUDENT' | 'TEACHER' | 'ADMIN';
}

const studentLinks: SidebarItem[] = [
  { label: 'Dashboard', href: '/student/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: 'Achievements', href: '/student/achievements', icon: <Trophy className="h-5 w-5" /> },
  { label: 'Leaderboard', href: '/student/leaderboard', icon: <BarChart3 className="h-5 w-5" /> },
  { label: 'Badges', href: '/student/badges', icon: <Award className="h-5 w-5" /> },
  { label: 'Profile', href: '/student/profile', icon: <User className="h-5 w-5" /> },
  { label: 'Notifications', href: '/student/notifications', icon: <Bell className="h-5 w-5" /> },
];

const teacherLinks: SidebarItem[] = [
  { label: 'Dashboard', href: '/teacher/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: 'Verifications', href: '/teacher/verifications', icon: <FileCheck className="h-5 w-5" /> },
  { label: 'Students', href: '/teacher/students', icon: <Users className="h-5 w-5" /> },
  { label: 'CGPA Import', href: '/teacher/cgpa', icon: <Upload className="h-5 w-5" /> },
  { label: 'Analytics', href: '/teacher/analytics', icon: <BarChart3 className="h-5 w-5" /> },
  { label: 'Leaderboard', href: '/teacher/leaderboard', icon: <Award className="h-5 w-5" /> },
];

const adminLinks: SidebarItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: 'Users', href: '/admin/users', icon: <Shield className="h-5 w-5" /> },
  { label: 'Admin Requests', href: '/admin/admin-requests', icon: <Shield className="h-5 w-5" /> },
  { label: 'Departments', href: '/admin/departments', icon: <GraduationCap className="h-5 w-5" /> },
  { label: 'Points Config', href: '/admin/points', icon: <Settings className="h-5 w-5" /> },
];

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const links = role === 'STUDENT' ? studentLinks
    : role === 'TEACHER' ? teacherLinks
    : adminLinks;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      const blob = await api.downloadAssignedStudentsReport();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `assigned-students-report-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to download report');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-40 p-2 rounded-xl bg-white dark:bg-[#18181b] border border-gray-100/80 dark:border-gray-800/80 shadow-apple-sm lg:hidden"
      >
        <Menu className="h-5 w-5 text-gray-500" />
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-full bg-white dark:bg-[#18181b] border-r border-gray-100/80 dark:border-gray-800/80 transition-all duration-300 flex flex-col',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className={cn('flex items-center h-16 px-4 border-b border-gray-100/80 dark:border-gray-800/80', collapsed && 'justify-center')}>
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/remarkable-logo.svg" alt="ReMarKable" className="h-8 w-8" />
            {!collapsed && (
              <span className="text-sm font-bold text-gray-900 dark:text-gray-100 tracking-tight">ReMarKable</span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto hidden lg:flex p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
          >
            <ChevronLeft className={cn('h-3.5 w-3.5 transition-transform', collapsed && 'rotate-180')} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                isActive(link.href)
                  ? 'bg-gray-50 text-gray-900 dark:bg-gray-800/50 dark:text-gray-100'
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50/50 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-800/30'
              )}
              title={collapsed ? link.label : undefined}
            >
              <span className={cn(
                'shrink-0',
                isActive(link.href)
                  ? 'text-gray-700 dark:text-gray-300'
                  : 'text-gray-400 dark:text-gray-500'
              )}>
                {link.icon}
              </span>
              {!collapsed && <span>{link.label}</span>}
            </Link>
          ))}
          {role === 'TEACHER' && (
            <button
              onClick={handleDownloadReport}
              disabled={downloading}
              title={collapsed ? 'Download Report' : undefined}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                downloading
                  ? 'opacity-60 cursor-not-allowed'
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50/50 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-800/30',
                collapsed && 'justify-center'
              )}
            >
              <span className="shrink-0">
                {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 shrink-0" />}
              </span>
              {!collapsed && <span>{downloading ? 'Preparing…' : 'Download Report (PDF)'}</span>}
            </button>
          )}
        </nav>

        <div className={cn('p-3 border-t border-gray-100/80 dark:border-gray-800/80 space-y-1', collapsed && 'flex flex-col items-center')}>
          {(role === 'STUDENT' || role === 'TEACHER') && (
            <a
              href={`mailto:harshstuffs@gmail.com?subject=Bug Report - ReMarKable&body=Describe the issue:%0A%0A%0A---%0AUser: %{USER_NAME}%0ARole: ${role}%0ADate: %{DATE}`}
              target="_blank"
              rel="noopener noreferrer"
              title={collapsed ? 'Report a Bug' : undefined}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                'text-gray-400 hover:text-gray-700 hover:bg-gray-50/50 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-800/30',
                collapsed && 'justify-center'
              )}
            >
              <span className="shrink-0">
                <Mail className="h-4 w-4 shrink-0" />
              </span>
              {!collapsed && <span>Report a Bug</span>}
            </a>
          )}
          <Link
            href={`/${role.toLowerCase()}/profile`}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-gray-700 hover:bg-gray-50/50 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-800/30 transition-all',
              collapsed && 'justify-center'
            )}
          >
            <User className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Profile</span>}
          </Link>
          <button
            onClick={handleLogout}
            title={collapsed ? 'Sign out' : undefined}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950/30 transition-all',
              collapsed && 'justify-center'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
