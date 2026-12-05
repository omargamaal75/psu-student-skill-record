import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 focus:outline-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
        <GraduationCap className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-sm font-bold tracking-tight text-slate-900">
            PSU Skill Record
          </span>
          <span className="block text-[11px] font-medium text-slate-500">
            Student Portfolio Platform
          </span>
        </div>
      )}
    </Link>
  );
}
