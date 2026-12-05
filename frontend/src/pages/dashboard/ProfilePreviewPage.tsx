import { useEffect, useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageLoader } from '../../components/common/Skeleton';
import { PublicProfileView } from '../../components/profile/PublicProfileView';
import { useToast } from '../../context/ToastContext';
import { studentService } from '../../services/resourceService';
import { PublicStudentProfile } from '../../types';
import { extractApiError } from '../../utils/format';

export function ProfilePreviewPage() {
  const toast = useToast();
  const [profile, setProfile] = useState<PublicStudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await studentService.getMyProfilePreview();
        setProfile(data);
      } catch (err) {
        toast.error(extractApiError(err, 'Could not load profile preview.'));
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  if (loading) return <PageLoader />;
  if (!profile) return null;

  const publicUrl = `${window.location.origin}/students/${profile.public_slug}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      toast.success('Profile link copied to clipboard.');
    } catch {
      toast.info(publicUrl);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Public Profile Preview</h1>
          <p className="text-sm text-slate-600">
            This is how your structured student portfolio appears to visitors.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={copyLink} className="btn-secondary">
            <Copy className="h-4 w-4" />
            Copy Profile Link
          </button>
          {profile.is_public && (
            <Link
              to={`/students/${profile.public_slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Open Public Page
              <ExternalLink className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      <PublicProfileView profile={profile} isPreview />
    </div>
  );
}
