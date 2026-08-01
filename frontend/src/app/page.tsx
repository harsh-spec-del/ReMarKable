'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  BarChart3, Award, Shield, ChevronRight,
  Trophy, FileCheck, Sparkles, TrendingUp, Users, Zap
} from 'lucide-react';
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
    <div className="min-h-screen bg-white dark:bg-[#0a0a0b]">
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

      {/* Hero Section */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-600/20 border border-blue-100 dark:border-blue-800/50 mb-8">
              <Sparkles className="h-4 w-4 text-blue-400 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Intelligent Education Analytics</span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-gray-100 tracking-tight leading-[1.1] mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">ReMarKable</span>
              <br />
              Student Performance
              <br />
              Analytics
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg sm:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Identify, track, and celebrate student achievements — from academics and sports to hackathons and internships.
              Built for colleges that value excellence.
            </motion.p>

            <motion.div variants={fadeUp} className="flex items-center justify-center gap-4 flex-wrap">
              <Link href="/register">
                <Button size="lg" className="text-base px-8">
                  Get Started Free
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

      {/* Features */}
      <section className="py-24 px-6 bg-gray-50 dark:bg-[#0a0a0b]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Everything you need to track performance
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              A comprehensive platform for students, teachers, and administrators.
            </motion.p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Trophy, title: 'Achievement Tracking', desc: 'Submit and verify academic and sports achievements with proof uploads.', color: 'text-blue-400 bg-blue-50 dark:bg-blue-600/20' },
              { icon: Award, title: 'Smart Point System', desc: 'Auto-calculated points for every achievement category. Fully configurable.', color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30' },
              { icon: BarChart3, title: 'Advanced Analytics', desc: 'Beautiful charts showing top performers, trends, and departmental insights.', color: 'text-blue-500 bg-blue-50 dark:bg-blue-600/30' },
              { icon: Shield, title: 'Verification Workflow', desc: 'Teachers review submissions, approve or reject with remarks and timestamps.', color: 'text-blue-500 bg-blue-50 dark:bg-blue-600/20' },
              { icon: TrendingUp, title: 'CGPA Import', desc: 'Bulk import CGPA from Excel. Auto-update student records with validation reports.', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30' },
              { icon: Users, title: 'Role-Based Portals', desc: 'Dedicated interfaces for students, teachers, and administrators.', color: 'text-blue-400 bg-blue-50 dark:bg-blue-600/30' },
            ].map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="bg-white dark:bg-[#18181b] rounded-2xl border border-gray-100 dark:border-gray-800 p-8 shadow-apple-sm hover:shadow-apple-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`h-12 w-12 rounded-xl ${feature.color} flex items-center justify-center mb-5`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { value: '10+', label: 'Achievement Categories' },
              { value: 'Auto', label: 'Point Calculation' },
              { value: 'Real-time', label: 'Leaderboard Updates' },
              { value: '8+', label: 'Badge Types' },
            ].map((stat, i) => (
              <motion.div key={i} variants={fadeUp} className="text-center">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{stat.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-gray-50 dark:bg-[#0a0a0b]">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Ready to transform education analytics?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-500 dark:text-gray-400 mb-8 max-w-lg mx-auto">
              Join leading colleges using ReMarKable to identify and celebrate their best performers.
            </motion.p>
            <motion.div variants={fadeUp}>
              <Link href="/register">
                <Button size="lg" className="text-base px-8">
                  Get Started
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <p>© 2026 ReMarKable. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}