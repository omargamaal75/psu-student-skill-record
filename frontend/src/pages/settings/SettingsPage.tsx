import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, KeyRound, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { studentService } from '../../services/resourceService';
import { StudentProfile } from '../../types';
import { extractApiError } from '../../utils/format';

const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Current password is required.'),
    new_password: z.string().min(8, 'New password must be at least 8 characters.'),
    confirm_new_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_new_password, {
    message: 'New passwords do not match.',
    path: ['confirm_new_password'],
  });

type PasswordFormValues = z.infer<typeof passwordSchema>;

export function SettingsPage() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [updatingPrivacy, setUpdatingPrivacy] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    studentService.getMyProfile().then(setProfile).catch(() => {});
  }, []);

  const handlePrivacyToggle = async (field: 'is_public' | 'show_email_publicly', value: boolean) => {
    setUpdatingPrivacy(true);
    try {
      const updated = await studentService.updateMyProfile({ [field]: value });
      setProfile(updated);
      await refreshUser();
      toast.success('Privacy settings updated.');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setUpdatingPrivacy(false);
    }
  };

  const onChangePassword = async (values: PasswordFormValues) => {
    try {
      await authService.changePassword(values);
      toast.success('Password updated successfully.');
      reset();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not update password.'));
    }
  };

  const publicUrl = profile ? `${window.location.origin}/students/${profile.public_slug}` : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account &amp; Privacy Settings</h1>
        <p className="text-sm text-slate-600">
          Control who can view your profile and keep your account credentials secure.
        </p>
      </div>

      {/* Privacy Settings */}
      <section className="card-surface p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900">Profile Visibility &amp; Sharing</h2>
        </div>

        <div className="mt-4 space-y-4">
          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Public Profile Visibility</p>
              <p className="text-xs text-slate-500">
                When enabled, anyone with your unique profile link can view your showcase.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={updatingPrivacy || !profile}
              checked={Boolean(profile?.is_public)}
              onChange={(e) => handlePrivacyToggle('is_public', e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>

          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">Display University Email Publicly</p>
              <p className="text-xs text-slate-500">
                Your email is hidden by default. Enable this only if you want visitors to see it.
              </p>
            </div>
            <input
              type="checkbox"
              disabled={updatingPrivacy || !profile}
              checked={Boolean(profile?.show_email_publicly)}
              onChange={(e) => handlePrivacyToggle('show_email_publicly', e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
          </label>

          {publicUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">Shareable Profile URL</p>
                <p className="truncate text-sm font-semibold text-slate-800">{publicUrl}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(publicUrl);
                  toast.success('Profile link copied!');
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Change Password */}
      <section className="card-surface p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900">Change Password</h2>
        </div>

        <form onSubmit={handleSubmit(onChangePassword)} className="mt-4 max-w-md space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Current Password</label>
            <input
              type="password"
              {...register('current_password')}
              className="input-field mt-1"
            />
            {errors.current_password && (
              <p className="mt-1 text-xs text-red-600">{errors.current_password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">New Password</label>
            <input type="password" {...register('new_password')} className="input-field mt-1" />
            {errors.new_password && (
              <p className="mt-1 text-xs text-red-600">{errors.new_password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Confirm New Password
            </label>
            <input
              type="password"
              {...register('confirm_new_password')}
              className="input-field mt-1"
            />
            {errors.confirm_new_password && (
              <p className="mt-1 text-xs text-red-600">{errors.confirm_new_password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
