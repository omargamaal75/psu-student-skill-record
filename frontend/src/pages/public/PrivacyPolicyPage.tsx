import { Footer } from '../../components/layout/Footer';
import { PublicNavbar } from '../../components/layout/PublicNavbar';

export function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="card-surface p-8">
          <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            PSU Student Skill Record respects your privacy. Profiles are private by default and
            become publicly accessible only when you explicitly choose to enable public visibility.
            Your university email address remains hidden from public visitors unless you opt to
            display it.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Uploaded images are validated, stripped of unnecessary metadata, and access-controlled
            so private student uploads cannot be viewed by unauthorized visitors.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
