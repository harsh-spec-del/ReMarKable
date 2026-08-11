'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

interface SearchResult {
  students: any[];
  achievements: any[];
  departments: any[];
}

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const openStudent = (id: string) => {
    setIsOpen(false);
    if (user?.role === 'STUDENT') {
      router.push('/student/leaderboard');
    } else if (user?.role === 'ADMIN') {
      router.push('/admin/users');
    } else {
      router.push(`/teacher/students/${id}`);
    }
  };

  const openAchievement = (id: string) => {
    setIsOpen(false);
    if (user?.role === 'STUDENT') {
      router.push(`/student/achievements/${id}`);
    } else if (user?.role === 'ADMIN') {
      router.push('/admin/users');
    } else {
      router.push(`/teacher/verifications/${id}`);
    }
  };

  useEffect(() => {
    const handler = setTimeout(async () => {
      if (query.length < 2) {
        setResults(null);
        setIsOpen(false);
        return;
      }

      setIsLoading(true);
      try {
        const res = await api.search(query);
        setResults(res.data.results);
        setIsOpen(true);
      } catch {
        setResults(null);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalResults = results
    ? results.students.length + results.achievements.length + results.departments.length
    : 0;

  return (
    <div ref={dropdownRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results && setIsOpen(true)}
          placeholder="Search students, achievements..."
          className={cn(
            'w-full pl-10 pr-10 py-2.5 text-sm rounded-xl',
            'bg-gray-100 dark:bg-gray-800',
            'border border-transparent focus:border-gray-200 dark:focus:border-gray-700',
            'text-gray-900 dark:text-gray-100 placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-blue-400/20',
            'transition-all duration-200'
          )}
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setResults(null); setIsOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && results && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full mt-2 w-full bg-white dark:bg-[#18181b] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-apple-xl overflow-hidden z-50"
          >
            <div className="max-h-80 overflow-y-auto p-2">
              {totalResults === 0 ? (
                <div className="p-4 text-center text-sm text-gray-400">No results found</div>
              ) : (
                <>
                  {results.students.length > 0 && (
                    <div>
                      <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Students</p>
                      {results.students.map((s: any) => (
                        <button
                          key={s.id}
                          onClick={() => openStudent(s.id)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                        >
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-xs text-white font-medium">
                            {s.user.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{s.user.name}</p>
                            <p className="text-xs text-gray-400">{s.registerNumber} · {s.department.shortName}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {results.achievements.length > 0 && (
                    <div className="mt-1">
                      <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Achievements</p>
                      {results.achievements.map((a: any) => (
                        <button
                          key={a.id}
                          onClick={() => openAchievement(a.id)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                        >
                          <div className="h-8 w-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                            <span className="text-xs font-medium text-gray-500">{a.category.name.slice(0, 2)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{a.title}</p>
                            <p className="text-xs text-gray-400">{a.student?.user?.name} · {a.organization}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
            {isLoading && (
              <div className="px-4 py-3 text-center text-xs text-gray-400 border-t border-gray-100 dark:border-gray-800">
                Searching...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
