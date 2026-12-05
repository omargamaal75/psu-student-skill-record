import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageLoader } from '../../components/common/Skeleton';
import { Footer } from '../../components/layout/Footer';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicProfileView } from '../../components/profile/PublicProfileView';
import { studentService } from '../../services/resourceService';
import { PublicStudentProfile } from '../../types';

export function PublicProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<PublicStudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const data = await studentService.getPublicProfile(slug);
        if (active) {
          setProfile(data);
          document.title = `${data.full_name} — PSU Student Skill Record`;
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      document.title = 'PSU Student Skill Record — Build Your University Journey';
    };
  }, [slug]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <PageLoader />
        ) : notFound || !profile ? (
          <div className="card-surface mx-auto max-w-lg p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">Profile Unavailable</h1>
            <p className="mt-2 text-sm text-slate-600">
              This student profile either does not exist or is currently set to private by the
              student.
            </p>
            <Link to="/" className="btn-primary mt-6">
              Return Home
            </Link>
          </div>
        ) : (
          <PublicProfileView profile={profile} />
        )}
      </main>
      <Footer />
    </div>
  );
}
