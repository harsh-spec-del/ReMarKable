'use client';

import { motion } from 'framer-motion';
import { User, Bell, Palette, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const settingsGroups = [
  {
    icon: <User className="h-5 w-5" />,
    title: 'Profile',
    desc: 'Manage your personal information, contact details, and photo.',
    color: 'text-gray-500 bg-gray-50 dark:bg-gray-800',
  },
  {
    icon: <Bell className="h-5 w-5" />,
    title: 'Notifications',
    desc: 'Manage email and in-app notification preferences.',
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
  },
  {
    icon: <Palette className="h-5 w-5" />,
    title: 'Appearance',
    desc: 'Customize the dashboard theme and display preferences.',
    color: 'text-blue-500 bg-blue-50 dark:bg-blue-600/30',
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Security',
    desc: 'Manage your password and account security settings.',
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30',
  },
];

export default function StudentSettingsPage() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Account preferences</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {settingsGroups.map((group, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card hover className="h-full">
              <div className="flex items-start gap-4">
                <div className={`h-11 w-11 rounded-xl ${group.color} flex items-center justify-center flex-shrink-0`}>
                  {group.icon}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{group.title}</h3>
                  <p className="text-xs text-gray-400 mt-1">{group.desc}</p>
                  <Badge variant="default" size="sm" className="mt-3">Coming soon</Badge>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
