'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

const departments = [
  { value: '', label: 'Select Department' },
  { value: 'Computer Science & Engineering', label: 'Computer Science & Engineering' },
  { value: 'Information Technology', label: 'Information Technology' },
  { value: 'Electronics & Communication', label: 'Electronics & Communication' },
  { value: 'Mechanical Engineering', label: 'Mechanical Engineering' },
  { value: 'Electrical & Electronics', label: 'Electrical & Electronics' },
  { value: 'Civil Engineering', label: 'Civil Engineering' },
];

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
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    registerNumber: '',
    departmentId: '',
    year: '',
    section: '',
    phone: '',
  });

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
      await register({ ...form, role: 'STUDENT' });
      toast.success('Account created successfully!');
      router.push('/student/dashboard');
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
          <p className="text-sm text-gray-500 dark:text-gray-400">Join as a student to start tracking achievements</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required className="col-span-2" />
            <Input label="Register Number" name="registerNumber" value={form.registerNumber} onChange={handleChange} placeholder="CS2021001" required />
            <Input label="Section" name="section" value={form.section} onChange={handleChange} placeholder="A" />
          </div>

          <Input label="Email" name="email" type="email" value={form.email} onChange={handleEmailChange} placeholder="25cs078@rmkec.ac.in" error={emailError} required />
          <Input label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="At least 6 characters" required />
          <Input label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Department"
              name="departmentId"
              options={departments.slice(1)}
              value={form.departmentId}
              onChange={handleChange}
              placeholder="Select Department"
              required
            />
            <Select
              label="Year"
              name="year"
              options={years.slice(1)}
              value={form.year}
              onChange={handleChange}
              placeholder="Select Year"
              required
            />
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
