import { useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Copy,
  Eye,
  FolderGit2,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/format';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'My Profile', icon: UserCircle },
  { to: '/dashboard/skills', label: 'Skills', icon: Sparkles },
  { to: '/dashboard/courses', label: 'Courses & Certifications', icon: BookOpen },
  { to: '/dashboard/experiences', label: 'Training & Internships', icon: Briefcase },
  { to: '/dashboard/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/dashboard/activities', label: 'Workshops & Events', icon: Calendar },
  { to: '/dashboard/achievements', label: 'Competitions & Awards', icon: Award },
  { to: '/dashboard/links', label: 'Professional Links', icon: Link2 },
  { to: '/dashboard/preview', label: 'Public Profile Preview', icon: Eye },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info('You have been logged out securely.');
    navigate('/login');
  };

  const handleCopyPublicLink = async () => {
    if (!user?.public_slug) return;
    const url = `${window.location.origin}/students/${user.public_slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(
        user.is_public
          ? 'Public profile link copied to clipboard!'
          : 'Link copied! Remember to set your profile to Public in Profile or Settings so visitors can view it.',
      );
    } catch {
      toast.info(`Your profile URL: ${url}`);
    }
  };

  const renderNavLinks = (onItemClick?: () => void) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}

      {user?.is_staff && (
        <div className="pt-3">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Administration
          </p>
          <NavLink
            to="/admin"
            onClick={onItemClick}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Admin Dashboard</span>
          </NavLink>
        </div>
      )}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-4">
          <BrandLogo to="/dashboard" />
        </div>
        {renderNavLinks()}
        <div className="border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <BrandLogo to="/dashboard" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
            <div className="border-t border-slate-200 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">Student Workspace</p>
              <p className="text-xs text-slate-500">
                {user?.faculty} {user?.department ? `• ${user.department}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyPublicLink}
              className="btn-secondary px-3 py-1.5 text-xs"
              title="Copy your shareable profile URL"
            >
              <Copy className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy Profile Link</span>
            </button>

            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture}
                  alt={user.full_name}
                  className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                  {getInitials(user?.full_name || 'Student')}
                </div>
              )}
              <div className="hidden text-left md:block">
                <p className="max-w-[140px] truncate text-xs font-semibold text-slate-900">
                  {user?.full_name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {user?.is_public ? 'Public Profile' : 'Private Profile'}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
