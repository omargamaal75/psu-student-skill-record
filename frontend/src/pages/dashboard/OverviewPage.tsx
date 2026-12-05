import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  ExternalLink,
  FolderGit2,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Badge } from '../../components/common/Badge';
import { CardSkeleton } from '../../components/common/Skeleton';
import { studentService } from '../../services/resourceService';
import { DashboardOverview } from '../../types';
import { formatDate } from '../../utils/format';

export function OverviewPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await studentService.getDashboardOverview();
        if (active) setData(res);
      } catch {
        if (active) setError('Unable to load dashboard overview.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
        <CardSkeleton count={6} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="card-surface p-6 text-sm text-red-600">
        {error || 'Failed to load dashboard.'}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Skills',
      value: data.stats.total_skills,
      icon: Sparkles,
      to: '/dashboard/skills',
      color: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Courses & Certs',
      value: data.stats.total_courses,
      icon: BookOpen,
      to: '/dashboard/courses',
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Projects',
      value: data.stats.total_projects,
      icon: FolderGit2,
      to: '/dashboard/projects',
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Training Experiences',
      value: data.stats.total_experiences,
      icon: Briefcase,
      to: '/dashboard/experiences',
      color: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Achievements',
      value: data.stats.total_achievements,
      icon: Award,
      to: '/dashboard/achievements',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Activities & Events',
      value: data.stats.total_activities,
      icon: Calendar,
      to: '/dashboard/activities',
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  const quickActions = [
    { label: 'Add Skill', to: '/dashboard/skills?action=new' },
    { label: 'Add Project', to: '/dashboard/projects?action=new' },
    { label: 'Add Course', to: '/dashboard/courses?action=new' },
    { label: 'Add Experience', to: '/dashboard/experiences?action=new' },
    { label: 'Add Achievement', to: '/dashboard/achievements?action=new' },
  ];

  const firstName = data.student_name.split(' ')[0] || data.student_name;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="card-surface flex flex-col justify-between gap-4 bg-gradient-to-r from-brand-700 to-indigo-700 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {firstName}!</h1>
          <p className="mt-1 text-sm text-brand-100">
            Keep building your university journey — every project, course, and skill counts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/dashboard/preview"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-white/25"
          >
            Preview Profile
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Badge
            variant={data.is_public ? 'success' : 'neutral'}
            className="border-white/20 bg-white text-slate-900"
          >
            {data.is_public ? 'Public Profile Active' : 'Private Profile'}
          </Badge>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="card-surface p-5">
        <h2 className="text-sm font-semibold text-slate-900">Quick Actions</h2>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {quickActions.map((act) => (
            <Link key={act.label} to={act.to} className="btn-secondary px-3.5 py-2 text-xs">
              <Plus className="h-3.5 w-3.5 text-brand-600" />
              {act.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="card-surface flex items-center justify-between p-5 transition-shadow hover:shadow-elevated"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Profile Completion & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Profile Completion</h2>
              <p className="text-xs text-slate-500">
                {data.profile_completion.completed_count} of {data.profile_completion.total_count}{' '}
                sections completed
              </p>
            </div>
            <span className="text-2xl font-extrabold text-brand-600">
              {data.profile_completion.percentage}%
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-all duration-500"
              style={{ width: `${data.profile_completion.percentage}%` }}
            />
          </div>

          <ul className="mt-5 space-y-2.5">
            {data.profile_completion.criteria.map((item) => (
              <li key={item.key} className="flex items-center justify-between text-sm">
                <Link
                  to={item.route}
                  className="flex items-center gap-2.5 text-slate-700 hover:text-brand-600"
                >
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <span className={item.completed ? 'line-through opacity-65' : ''}>
                    {item.label}
                  </span>
                </Link>
                <span className="text-xs font-medium text-slate-400">+{item.weight}%</span>
              </li>
            ))}
          </ul>

          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
            {data.profile_completion.disclaimer}
          </p>
        </section>

        <section className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
          <p className="text-xs text-slate-500">Your latest added or updated records</p>

          {data.recent_activity.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm font-medium text-slate-700">No records added yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Use the Quick Actions above to add your first skill, course, or project.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {data.recent_activity.map((item) => (
                <li key={`${item.type}-${item.id}`} className="py-3">
                  <Link
                    to={item.route}
                    className="flex items-center justify-between gap-3 rounded-lg transition-colors hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant="brand">{item.type}</Badge>
                        <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {item.subtitle} • Updated {formatDate(item.updated_at)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
