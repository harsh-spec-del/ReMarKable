'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0b] flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/remarkable-logo.svg" alt="ReMarKable" className="h-8 w-8" />
            <span className="text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight">ReMarKable</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section - Only this section */}
      <section className="flex-1 pt-32 pb-24 px-6 flex flex-col">
        <div className="max-w-6xl mx-auto flex-1 flex flex-col justify-center">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-gray-100 tracking-tight leading-[1.1] mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">ReMarKable</span>
              <br />
              Student Performance
              <br />
              Analytics
            </motion.h1>

            <motion.div variants={fadeUp} className="flex items-center justify-center gap-4 flex-wrap">
              <Link href="/register">
                <Button size="lg" className="text-base px-8">
                  Get Started
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="text-base px-8">
                  Sign In
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-4 px-6 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <p>© 2026 ReMarKable. Rights reserved by <a href="https://eaedhen-tech.web.app" target="_blank" rel="noopener noreferrer" className="underline hover:text-white dark:hover:text-gray-200">eaedhen-tech.web.app</a></p>
          <div className="flex items-center gap-6">
            <a href="https://eaedhen-tech.web.app/privacy" target="_blank" rel="noopener noreferrer" className="underline hover:text-white dark:hover:text-gray-200">Privacy</a>
            <a href="https://eaedhen-tech.web.app/terms" target="_blank" rel="noopener noreferrer" className="underline hover:text-white dark:hover:text-gray-200">Terms</a>
            <a href="https://eaedhen.netlify.app" target="_blank" rel="noopener noreferrer" className="underline hover:text-white dark:hover:text-gray-200">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}