import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  FolderGit2,
  Link2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Footer } from '../../components/layout/Footer';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { useAuth } from '../../context/AuthContext';

const FEATURES = [
  {
    icon: UserCheck,
    title: 'Personal Student Profile',
    description:
      'Present your faculty, department, academic year, bio, and privacy-controlled public portfolio URL.',
  },
  {
    icon: Sparkles,
    title: 'Skills & Competencies',
    description:
      'Organize approved technical and soft skills with clear proficiency levels and experience.',
  },
  {
    icon: BookOpen,
    title: 'Courses & Certifications',
    description:
      'Track online courses, training programs, credential IDs, issue dates, and supporting certificates.',
  },
  {
    icon: Briefcase,
    title: 'Training & Internships',
    description:
      'Document internships, summer training, and volunteer roles in a clean chronological timeline.',
  },
  {
    icon: FolderGit2,
    title: 'Projects Showcase',
    description:
      'Highlight academic and personal builds with cover images, technologies used, and GitHub/demo links.',
  },
  {
    icon: Calendar,
    title: 'Workshops & Events',
    description:
      'Record seminars, student activities, conferences, and technical workshops across your university years.',
  },
  {
    icon: Award,
    title: 'Competitions & Awards',
    description:
      'Showcase hackathon placements, academic honors, and research recognitions in one place.',
  },
  {
    icon: Link2,
    title: 'Professional Links',
    description:
      'Connect verified HTTPS links to GitHub, LinkedIn, Behance, and approved personal portfolios.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your account and complete your profile',
    description:
      'Register with your university email, select your faculty and department, and set up your personal profile.',
  },
  {
    step: '02',
    title: 'Add your skills, experiences, projects, and achievements',
    description:
      'Use your private Student Workspace to document every course, internship, project, and award as you grow.',
  },
  {
    step: '03',
    title: 'Share your professional student profile',
    description:
      'Switch your profile visibility to Public whenever you are ready and share your unique profile link.',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <Sparkles className="h-3.5 w-3.5" />
                PSU Student Skill Record
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Your University Journey Deserves More Than a Transcript.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Build your professional student profile, organize your achievements, showcase your
                projects, and turn everything you learn into a digital record that grows with you.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="btn-primary px-6 py-3 text-base"
                >
                  {isAuthenticated ? 'Open Student Workspace' : 'Create Your Profile'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#features" className="btn-secondary px-6 py-3 text-base">
                  Explore Features
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Privacy-Controlled Sharing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Structured Digital Portfolio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Built for Port Said University Students
                </span>
              </div>
            </div>

            {/* Modern Preview Mock Card */}
            <div className="relative">
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-elevated">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 font-bold text-white">
                      AM
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Student Digital Skill Record</p>
                      <p className="text-xs text-slate-400">Faculty of Engineering • Portfolio</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    Structured Profile
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-800/80 p-3">
                    <p className="text-xs text-slate-400">Skills</p>
                    <p className="mt-1 text-lg font-bold text-white">Technical &amp; Soft</p>
                  </div>
                  <div className="rounded-xl bg-slate-800/80 p-3">
                    <p className="text-xs text-slate-400">Projects</p>
                    <p className="mt-1 text-lg font-bold text-white">Showcase</p>
                  </div>
                  <div className="rounded-xl bg-slate-800/80 p-3">
                    <p className="text-xs text-slate-400">Awards</p>
                    <p className="mt-1 text-lg font-bold text-white">Timeline</p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5 rounded-xl bg-slate-800/60 p-4 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span>Courses &amp; Certifications</span>
                    <span className="text-brand-300">Verified URLs</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Training &amp; Internships</span>
                    <span className="text-brand-300">Duration Tracking</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Shareable Public Slug</span>
                    <span className="text-brand-300">/students/your-name</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="card-surface grid gap-8 p-8 lg:grid-cols-2 lg:p-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                Why PSU Student Skill Record
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                One unified record for everything you build and learn.
              </h2>
            </div>
            <div className="space-y-4 text-sm leading-relaxed text-slate-600">
              <p>
                Traditional academic transcripts capture grades, but they rarely reflect the
                internships, personal projects, workshops, hackathons, and technical skills you
                develop throughout university.
              </p>
              <p>
                PSU Student Skill Record brings those experiences out of scattered folders and into
                a clean, structured workspace—helping you track your growth and share a polished
                digital profile on your own terms.
              </p>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Features</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Everything You Need to Document Your Growth
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
              Purpose-built modules designed for university students, backed by structured
              categories and privacy controls.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="card-surface p-6 transition-shadow hover:shadow-elevated"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                Three Simple Steps to Build Your Record
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((item) => (
                <div key={item.step} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <span className="inline-block rounded-lg bg-brand-600 px-3 py-1 text-xs font-bold text-white">
                    Step {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-primary px-6 py-3">
                {isAuthenticated ? 'Go to My Workspace' : 'Start Building Your Profile'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
