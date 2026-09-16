import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Privacy Policy | ReMarKable',
  description: 'ReMarKable Privacy Policy - How we collect, use, and protect your data.',
};

export default function PrivacyPage() {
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
                Privacy Policy
              </h1>
              <p className="text-lg text-gray-500 dark:text-gray-400">
                Last updated: September 2025
              </p>
            </header>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">1. Introduction</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                ReMarKable ("we," "our," "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our student performance analytics platform.
              </p>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                By using ReMarKable, you agree to the collection and use of information in accordance with this policy. If you do not agree with this policy, please do not use our service.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">2. Information We Collect</h2>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">2.1 Personal Information</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We collect information you provide directly to us, including:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Name, email address, phone number</li>
                <li>Role (student, teacher, administrator)</li>
                <li>Institutional affiliation, department, year/section</li>
                <li>Registration/employee ID numbers</li>
                <li>Profile photo (optional)</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">2.2 Academic & Performance Data</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We collect and process data related to student achievements:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Achievement submissions (titles, descriptions, categories, dates, organizations)</li>
                <li>Supporting documents and proof files</li>
                <li>CGPA records and academic transcripts</li>
                <li>Points, badges, rankings, and leaderboard positions</li>
                <li>Verification status and teacher remarks</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">2.3 Automatic Data Collection</h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                When you use our platform, we automatically collect:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Device information (IP address, browser type, operating system)</li>
                <li>Usage analytics (pages visited, features used, session duration)</li>
                <li>Log data (timestamps, actions performed, error reports)</li>
              </ul>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">3. How We Use Your Information</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Provide, maintain, and improve our platform</li>
                <li>Process achievement submissions and verification workflows</li>
                <li>Generate performance analytics, leaderboards, and reports</li>
                <li>Send notifications about verification status, rankings, and badges</li>
                <li>Enable role-based access (student, teacher, admin portals)</li>
                <li>Communicate with you about updates, announcements, and support</li>
                <li>Ensure platform security and prevent fraud</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">4. Data Sharing & Disclosure</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We do not sell your personal information. We may share data in the following circumstances:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li><strong>Within your institution:</strong> Teachers and administrators can view student data within their assigned scope (department, year, assigned students).</li>
                <li><strong>Service providers:</strong> Third-party services that help us operate (Firebase for auth/storage, Neon for database, Render for hosting). These providers are bound by strict confidentiality agreements.</li>
                <li><strong>Legal requirements:</strong> When required by law, court order, or to protect our rights and safety.</li>
                <li><strong>Aggregated analytics:</strong> Anonymized, aggregated data may be shared for research or platform improvements.</li>
              </ul>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">5. Data Retention</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We retain your information for as long as your account is active or as needed to provide services. Specific retention periods:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Account data: Until account deletion</li>
                <li>Achievement records: Permanent (for institutional records)</li>
                <li>CGPA/Academic records: As per institutional policy</li>
                <li>Usage logs: 12 months</li>
                <li>Deleted account data: Purged within 30 days</li>
              </ul>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">6. Your Rights</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Depending on your jurisdiction, you may have the right to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Access your personal data</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of your data (subject to institutional record requirements)</li>
                <li>Restrict or object to processing</li>
                <li>Data portability</li>
                <li>Withdraw consent (where processing is based on consent)</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                To exercise these rights, contact us at <a href="https://eaedhen.netlify.app" className="underline hover:text-green-400">eaedhen.netlify.app</a>.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">7. Security</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We implement appropriate technical and organizational measures to protect your data:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2 mb-6">
                <li>Encryption in transit (TLS 1.2+) and at rest</li>
                <li>Firebase Authentication with secure token management</li>
                <li>Role-based access control (RBAC) with principle of least privilege</li>
                <li>Regular security audits and dependency updates</li>
                <li>Secure file storage with signed URLs</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                However, no method of transmission over the Internet or electronic storage is 100% secure.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">8. Children's Privacy</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                Our platform is designed for college/university students (typically 18+). We do not knowingly collect data from children under 13. If you believe we have collected data from a child, please contact us immediately.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">9. Changes to This Policy</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page with an updated "Last updated" date. Continued use of the platform after changes constitutes acceptance.
              </p>
            </section>

            <section className="mb-10">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">10. Contact Us</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                If you have questions about this Privacy Policy or our data practices, contact us:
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