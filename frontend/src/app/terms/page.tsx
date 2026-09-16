import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Terms of Service | ReMarKable',
  description: 'ReMarKable Terms of Service - Rules and guidelines for using our student performance analytics platform.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0b]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="flex items-center gap-2.5">
              <img src="/remarkable-logo.svg" alt="ReMarKable" className="h-8 w-8" />
              <span className="text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight">ReMarKable</span>
            </Link>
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

      <main className="pt-32 pb-16 px-6">
        <div className="max-w-3xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-10">
            <ChevronLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <article className="prose prose-gray dark:prose-invert max-w-none">
            <header className="mb-12">
              <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-gray-100 tracking-tight mb-4">
                Terms of Service
              </h1>
              <p className="text-lg text-gray-500 dark:text-gray-400">
                Last updated: September 2025
              </p>
            </header>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                By accessing or using ReMarKable ("the Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not use the Platform.
              </p>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                These Terms apply to all users, including students, teachers, administrators, and any other persons accessing the Platform.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">2. Description of Service</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                ReMarKable is a student performance analytics platform designed for educational institutions. It provides:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Achievement submission and verification workflows</li>
                <li>Points-based reward system with configurable categories</li>
                <li>Performance analytics, leaderboards, and reporting</li>
                <li>CGPA import and academic record management</li>
                <li>Badge and recognition system</li>
                <li>Role-based portals for students, teachers, and administrators</li>
              </ul>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">3. User Accounts & Eligibility</h2>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">3.1 Registration</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                You must provide accurate, current, and complete information during registration. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">3.2 Roles</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Accounts are assigned roles (Student, Teacher, Administrator) by your institution. Your role determines your permissions and data access. Role assignments can only be modified by administrators.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">3.3 Institutional Affiliation</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Access is typically granted through institutional affiliation. Your institution may manage user provisioning, deprovisioning, and data ownership.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">4. Acceptable Use</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                You agree not to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Submit false, misleading, or fraudulent achievement claims</li>
                <li>Upload malicious files, viruses, or harmful content</li>
                <li>Attempt to gain unauthorized access to other users' data</li>
                <li>Impersonate another user or misrepresent your role</li>
                <li>Scrape, crawl, or extract data programmatically without permission</li>
                <li>Use the Platform for any illegal or unauthorized purpose</li>
                <li>Interfere with platform integrity, performance, or security</li>
                <li>Harass, abuse, or harm other users</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Violations may result in account suspension, termination, or legal action.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">5. Intellectual Property</h2>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">5.1 Platform Ownership</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                The Platform, including its design, code, features, and functionality, is owned by ReMarKable and protected by intellectual property laws. You may not copy, modify, distribute, or reverse-engineer any part of the Platform.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">5.2 User Content</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                You retain ownership of content you submit (achievements, documents, profiles). By submitting content, you grant us a license to store, process, display, and use it to provide the Platform services.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">5.3 Institutional Data</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Student performance data, achievement records, and academic information belong to the respective institution. We act as a data processor on behalf of the institution.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">6. Submissions & Verification</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Students may submit achievements for verification. Teachers review submissions and may approve, reject, or request additional information. Approved achievements earn points based on institutional configuration. Rejected submissions include teacher remarks.
              </p>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                The institution has final authority over verification decisions. ReMarKable does not adjudicate disputes.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">7. Privacy & Data Protection</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Your use of the Platform is also governed by our <a href="/privacy" className="underline hover:text-green-400">Privacy Policy</a>. By using the Platform, you consent to our collection and use of data as described therein.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">8. Disclaimers & Limitation of Liability</h2>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">8.1 No Warranty</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                The Platform is provided "as is" and "as available" without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, or non-infringement.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">8.2 Limitation of Liability</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                To the maximum extent permitted by law, ReMarKable shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of data, revenue, or goodwill, arising from your use of the Platform.
              </p>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">8.3 Institutional Responsibility</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Institutions are responsible for managing user access, data accuracy, and compliance with applicable education regulations (e.g., FERPA, GDPR).
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">9. Indemnification</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                You agree to indemnify and hold harmless ReMarKable, its officers, employees, and agents from any claims, damages, losses, or expenses (including legal fees) arising from your breach of these Terms or misuse of the Platform.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">10. Termination</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We may suspend or terminate your access at any time for breach of these Terms. Upon termination, your right to use the Platform ceases immediately. Certain provisions (IP, liability, indemnification) survive termination.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">11. Governing Law</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                These Terms are governed by the laws of India, without regard to conflict of law principles. Disputes shall be resolved in the courts of the relevant jurisdiction.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">12. Changes to Terms</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We may modify these Terms at any time. Material changes will be communicated via the Platform or email. Continued use after changes constitutes acceptance.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">13. Contact Us</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Questions about these Terms? Contact us:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Website: <a href="https://eaedhen.netlify.app" className="underline hover:text-green-400" target="_blank" rel="noopener noreferrer">eaedhen.netlify.app</a></li>
                <li>Platform: <a href="https://eaedhen-tech.web.app" className="underline hover:text-green-400" target="_blank" rel="noopener noreferrer">eaedhen-tech.web.app</a></li>
              </ul>
            </section>
          </article>
        </div>
      </main>

      <footer className="py-4 px-6 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <p>© 2026 ReMarKable. Rights reserved by <a href="https://eaedhen-tech.web.app" target="_blank" rel="noopener noreferrer" className="underline hover:text-green-400 dark:hover:text-green-400">eaedhen-tech.web.app</a></p>
          <div className="flex items-center gap-6">
            <a href="/privacy" className="underline hover:text-green-400 dark:hover:text-green-400 transition-colors">Privacy</a>
            <a href="/terms" className="underline hover:text-green-400 dark:hover:text-green-400 transition-colors">Terms</a>
            <a href="https://eaedhen.netlify.app" target="_blank" rel="noopener noreferrer" className="underline hover:text-green-400 dark:hover:text-green-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}