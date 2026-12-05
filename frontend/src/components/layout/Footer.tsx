import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo to="/" />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              PSU Student Skill Record helps Port Said University students document, organize, and
              showcase their skills, courses, internships, projects, activities, and achievements
              through a structured digital record.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Contact: support@psu-skill-record.example (Platform Support Placeholder)
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <a href="/#about" className="hover:text-brand-600">
                  About
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-brand-600">
                  Features
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-brand-600">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-600">
                  Create Your Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Legal &amp; Privacy
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/privacy" className="hover:text-brand-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-brand-600">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-600">
                  Student Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} PSU Student Skill Record. Independent Student Portfolio Platform.</p>
          <p>Build Your University Journey — One Achievement at a Time.</p>
        </div>
      </div>
    </footer>
  );
}
