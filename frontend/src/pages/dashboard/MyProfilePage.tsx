import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';

import { CharacterCounter } from '../../components/common/CharacterCounter';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { PageLoader } from '../../components/common/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { studentService } from '../../services/resourceService';
import { StudentProfile } from '../../types';
import { extractApiError } from '../../utils/format';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters.').max(150),
  student_id: z.string().max(30).optional(),
  faculty: z.string().min(1, 'Faculty is required.'),
  department: z.string().min(2, 'Department is required.').max(150),
  academic_year: z.string().min(1, 'Academic year is required.'),
  graduation_year: z
    .string()
    .optional()
    .refine((v) => !v || (/^\d{4}$/.test(v) && Number(v) >= 2000 && Number(v) <= 2040), {
      message: 'Enter a valid year between 2000 and 2040.',
    }),
  professional_title: z.string().max(120).optional(),
  bio: z.string().max(300, 'Bio must be 300 characters or fewer.').optional(),
  career_interests: z
    .string()
    .max(300, 'Career interests must be 300 characters or fewer.')
    .optional(),
  location: z.string().max(120).optional(),
  public_slug: z
    .string()
    .min(3, 'Slug must be at least 3 characters.')
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only.'),
  is_public: z.boolean(),
  show_email_publicly: z.boolean(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function MyProfilePage() {
  const { refreshUser } = useAuth();
  const { metadata } = useMetadata();
  const toast = useToast();

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await studentService.getMyProfile();
        setProfile(data);
        reset({
          full_name: data.full_name,
          student_id: data.student_id || '',
          faculty: data.faculty,
          department: data.department,
          academic_year: data.academic_year,
          graduation_year: data.graduation_year ? String(data.graduation_year) : '',
          professional_title: data.professional_title || '',
          bio: data.bio || '',
          career_interests: data.career_interests || '',
          location: data.location || '',
          public_slug: data.public_slug,
          is_public: data.is_public,
          show_email_publicly: data.show_email_publicly,
        });
      } catch (err) {
        toast.error(extractApiError(err, 'Failed to load profile.'));
      } finally {
        setLoading(false);
      }
    })();
  }, [reset, toast]);

  const bioVal = watch('bio') || '';
  const interestsVal = watch('career_interests') || '';

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      const formData = new FormData();
      formData.append('full_name', values.full_name);
      formData.append('student_id', values.student_id || '');
      formData.append('faculty', values.faculty);
      formData.append('department', values.department);
      formData.append('academic_year', values.academic_year);
      if (values.graduation_year) {
        formData.append('graduation_year', values.graduation_year);
      } else {
        formData.append('graduation_year', '');
      }
      formData.append('professional_title', values.professional_title || '');
      formData.append('bio', values.bio || '');
      formData.append('career_interests', values.career_interests || '');
      formData.append('location', values.location || '');
      formData.append('public_slug', values.public_slug.toLowerCase());
      formData.append('is_public', String(values.is_public));
      formData.append('show_email_publicly', String(values.show_email_publicly));

      if (selectedImage) {
        formData.append('profile_picture', selectedImage);
      } else if (removeImage) {
        formData.append('remove_image', 'true');
      }

      const updated = await studentService.updateMyProfile(formData);
      setProfile(updated);
      setSelectedImage(null);
      setRemoveImage(false);
      await refreshUser();
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to update profile.'));
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-600">
            Manage your personal information, academic details, and public profile visibility.
          </p>
        </div>
        <Link to="/dashboard/preview" className="btn-secondary">
          <Eye className="h-4 w-4" />
          Preview Public Profile
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card-surface space-y-6 p-6">
        <ImageUploadField
          label="Profile Picture"
          currentImageUrl={profile?.profile_picture}
          selectedFile={selectedImage}
          removeExisting={removeImage}
          onFileSelect={setSelectedImage}
          onRemoveToggle={setRemoveImage}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name *</label>
            <input type="text" {...register('full_name')} className="input-field mt-1" />
            {errors.full_name && (
              <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">University Email</label>
            <input
              type="email"
              value={profile?.email || ''}
              disabled
              className="input-field mt-1"
            />
            <p className="mt-1 text-xs text-slate-400">Hidden from public profile by default.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Faculty *</label>
            <select {...register('faculty')} className="input-field mt-1">
              {(metadata?.faculties || []).map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Department *</label>
            <input type="text" {...register('department')} className="input-field mt-1" />
            {errors.department && (
              <p className="mt-1 text-xs text-red-600">{errors.department.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Academic Year *</label>
            <select {...register('academic_year')} className="input-field mt-1">
              {(metadata?.academic_years || []).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Professional Title</label>
            <input
              type="text"
              placeholder="e.g., Full-Stack Engineering Student"
              {...register('professional_title')}
              className="input-field mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Graduation Year</label>
            <input
              type="number"
              placeholder="2027"
              {...register('graduation_year')}
              className="input-field mt-1"
            />
            {errors.graduation_year && (
              <p className="mt-1 text-xs text-red-600">{errors.graduation_year.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Location</label>
            <input
              type="text"
              placeholder="Port Said, Egypt"
              {...register('location')}
              className="input-field mt-1"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-700">
              Short Professional Bio
            </label>
            <CharacterCounter current={bioVal.length} max={300} />
          </div>
          <textarea
            rows={3}
            placeholder="Summarize your academic focus, interests, and goals..."
            {...register('bio')}
            className="input-field mt-1"
          />
          {errors.bio && <p className="mt-1 text-xs text-red-600">{errors.bio.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-slate-700">Career Interests</label>
            <CharacterCounter current={interestsVal.length} max={300} />
          </div>
          <textarea
            rows={2}
            placeholder="e.g., Backend Engineering, Embedded Systems, Data Science"
            {...register('career_interests')}
            className="input-field mt-1"
          />
          {errors.career_interests && (
            <p className="mt-1 text-xs text-red-600">{errors.career_interests.message}</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Public Profile URL Slug *
            </label>
            <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3">
              <span className="text-xs text-slate-400">/students/</span>
              <input
                type="text"
                {...register('public_slug')}
                className="w-full border-0 bg-transparent py-2 pl-1 text-sm text-slate-900 focus:outline-none"
              />
            </div>
            {errors.public_slug && (
              <p className="mt-1 text-xs text-red-600">{errors.public_slug.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-6">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                {...register('is_public')}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Make my profile public (visible via shareable link)
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                {...register('show_email_publicly')}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Show university email on public profile
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
