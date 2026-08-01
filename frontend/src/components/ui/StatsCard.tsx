'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  suffix?: string;
  trend?: { value: number; isPositive: boolean };
  className?: string;
  color?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple' | 'indigo';
  animate?: boolean;
}

export function StatsCard({ icon, label, value, suffix, trend, className, color = 'blue', animate = true }: StatsCardProps) {
  const [displayValue, setDisplayValue] = useState(animate ? 0 : value);

  const colors = {
    blue: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 ring-1 ring-emerald-200/50 dark:ring-emerald-800/30',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 ring-1 ring-emerald-200/50 dark:ring-emerald-800/30',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 ring-1 ring-amber-200/50 dark:ring-amber-800/30',
    red: 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400 ring-1 ring-red-200/50 dark:ring-red-800/30',
  purple: 'bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400 ring-1 ring-violet-200/50 dark:ring-violet-800/30',
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 ring-1 ring-indigo-200/50 dark:ring-indigo-800/30',
  };

  useEffect(() => {
    if (!animate || typeof value !== 'number') {
      setDisplayValue(value);
      return;
    }

    const duration = 1000;
    const steps = 30;
    const increment = (value as number) / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= (value as number)) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.round(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value, animate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'bg-white dark:bg-[#18181b] rounded-xl border border-gray-100/80 dark:border-gray-800/80 p-5 shadow-apple-sm',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-gray-400 dark:text-gray-500 tracking-wide uppercase">{label}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
              {displayValue}
            </span>
            {suffix && <span className="text-sm font-medium text-gray-400 dark:text-gray-500">{suffix}</span>}
          </div>
          {trend && (
            <div className={cn(
              'flex items-center gap-1 text-xs font-medium',
              trend.isPositive ? 'text-emerald-600' : 'text-red-500'
            )}>
              <span>{trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
              <span className="text-gray-400">vs last month</span>
            </div>
          )}
        </div>
        <div className={cn('p-2.5 rounded-lg', colors[color])}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
