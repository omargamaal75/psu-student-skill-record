import { Footer } from '../../components/layout/Footer';
import { PublicNavbar } from '../../components/layout/PublicNavbar';

export function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="card-surface p-8">
          <h1 className="text-2xl font-bold text-slate-900">Terms of Service</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Students are responsible for the accuracy of the skills, courses, experiences, projects,
            activities, and achievements they record on PSU Student Skill Record. Do not upload
            misleading information, unauthorized files, or unapproved external links.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            This platform is a self-managed student portfolio and achievement record and does not
            constitute an official university transcript or institutional verification unless
            explicitly integrated.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
