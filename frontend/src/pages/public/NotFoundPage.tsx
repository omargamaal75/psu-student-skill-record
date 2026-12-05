import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/layout/PublicNavbar';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="text-center">
          <p className="text-sm font-bold text-brand-600">404</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Page Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            The page you requested could not be found.
          </p>
          <Link to="/" className="btn-primary mt-6">
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
}
