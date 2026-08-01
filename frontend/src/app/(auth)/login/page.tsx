'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Lock, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER' | 'ADMIN'>('STUDENT');
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const validateEmail = (value: string) => {
    if (value && !/^[^\s@]+@rmkec\.ac\.in$/i.test(value)) {
      setEmailError('Only @rmkec.ac.in email addresses are allowed');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) return;
    setIsLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back!');
      const redirect =
        role === 'STUDENT' ? '/student/dashboard' : role === 'TEACHER' ? '/teacher/dashboard' : '/admin/dashboard';
      router.push(redirect);
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-page-bg dark:bg-[#0a0a0b]">
      <div className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="text-center mb-10">
            <Link href="/" className="inline-flex items-center gap-3 mb-8">
              <img src="/remarkable-logo.svg" alt="ReMarKable" className="h-10 w-10" />
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100">ReMarKable</span>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Welcome back</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Sign in to your account</p>
          </div>

          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-8">
            {(['STUDENT', 'TEACHER', 'ADMIN'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  role === r
                    ? 'bg-white dark:bg-[#27272a] text-gray-900 dark:text-gray-100 shadow-apple-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {r.charAt(0) + r.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="25cs078@rmkec.ac.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) validateEmail(e.target.value);
              }}
              onBlur={(e) => validateEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              error={emailError}
              required
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 bottom-2.5 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Sign in
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-blue-400 dark:text-blue-400 font-medium hover:underline">
              Create one
            </Link>
          </p>

          <div className="mt-6 p-4 rounded-xl bg-gray-100 dark:bg-gray-800/50">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Demo Accounts:</p>
            <div className="space-y-1 text-xs text-gray-400 dark:text-gray-500">
              <p>Admin: admin@rmkec.ac.in / password123</p>
              <p>Student: test.student@rmkec.ac.in / password123</p>
              <p>Teacher: test.teacher@rmkec.ac.in / password123</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
