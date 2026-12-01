'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

const years = [
  { value: '', label: 'Select Year' },
  { value: 'FIRST', label: 'First Year' },
  { value: 'SECOND', label: 'Second Year' },
  { value: 'THIRD', label: 'Third Year' },
  { value: 'FOURTH', label: 'Fourth Year' },
];

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [departments, setDepartments] = useState<{ value: string; label: string }[]>([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT',
    registerNumber: '',
    employeeId: '',
    departmentId: '',
    year: '',
    section: '',
    phone: '',
  });

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? sessionStorage.getItem('rk_register_role') : null;
    if (saved === 'TEACHER' || saved === 'ADMIN') {
      setForm((f) => ({ ...f, role: saved }));
      sessionStorage.removeItem('rk_register_role');
    }
    api
      .getDepartments()
      .then((res: any) => {
        const list = res?.data?.departments || [];
        setDepartments(list.map((d: any) => ({ value: d.id, label: d.name })));
        if (list.length === 0) {
          toast.error('No departments configured yet. Please contact the administrator.');
        }
      })
      .catch(() => toast.error('Failed to load departments'));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, email: e.target.value });
    if (emailError && !/^[^\s@]+@rmkec\.ac\.in$/i.test(e.target.value)) {
      setEmailError('Only @rmkec.ac.in email addresses are allowed');
    } else {
      setEmailError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@rmkec\.ac\.in$/i.test(form.email)) {
      setEmailError('Only @rmkec.ac.in email addresses are allowed');
      return;
    }
    setIsLoading(true);

    try {
      await register({ ...form, role: form.role });
      toast.success('Account created successfully!');
      router.push(form.role === 'ADMIN' ? '/admin/dashboard' : form.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-page-bg dark:bg-[#0a0a0b] px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 mb-8">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-6">
            <img src="/remarkable-logo.svg" alt="ReMarKable" className="h-10 w-10" />
            <span className="text-xl font-bold text-gray-900 dark:text-gray-100">ReMarKable</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Create your account</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Choose your role to create the right account</p>
        </div>

        <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-6">
          {(['STUDENT', 'TEACHER', 'ADMIN'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setForm({ ...form, role: r })}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                form.role === r
                  ? 'bg-white dark:bg-[#27272a] text-gray-900 dark:text-gray-100 shadow-apple-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Your full name" required className="col-span-2" />
            {form.role === 'STUDENT' && (
              <>
                <Input label="Register Number" name="registerNumber" value={form.registerNumber} onChange={handleChange} placeholder="CS2021001" required className="col-span-2" />
                <Input label="Section" name="section" value={form.section} onChange={handleChange} placeholder="A" />
              </>
            )}
            {form.role !== 'STUDENT' && (
              <Input label="Employee ID" name="employeeId" value={form.employeeId} onChange={handleChange} placeholder="Staff ID" required className="col-span-2" />
            )}
          </div>

          <Input label="Email" name="email" type="email" value={form.email} onChange={handleEmailChange} placeholder="25cs078@rmkec.ac.in" error={emailError} required />
          <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" required />
          <Input label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />

          <div className="grid grid-cols-2 gap-4">
            {form.role !== 'ADMIN' && (
              <Select
                label="Department"
                name="departmentId"
                options={departments}
                value={form.departmentId}
                onChange={handleChange}
                placeholder="Select Department"
                required
              />
            )}
            {form.role === 'STUDENT' && (
              <Select
                label="Year"
                name="year"
                options={years.slice(1)}
                value={form.year}
                onChange={handleChange}
                placeholder="Select Year"
                required
              />
            )}
          </div>

          <Button type="submit" className="w-full" size="lg" isLoading={isLoading} rightIcon={<ChevronRight className="h-4 w-4" />}>
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-400 dark:text-blue-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
