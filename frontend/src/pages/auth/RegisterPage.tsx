import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { BrandLogo } from '../../components/layout/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { extractApiError } from '../../utils/format';

const registerSchema = z
  .object({
    full_name: z.string().min(2, 'Full name must be at least 2 characters.').max(150),
    email: z.string().email('Please enter a valid email address.'),
    student_id: z.string().max(30).optional(),
    faculty: z.string().min(1, 'Please select your faculty.'),
    department: z.string().min(2, 'Department is required.').max(150),
    academic_year: z.string().min(1, 'Please select your academic year.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Za-z]/, 'Password must contain at least one letter.')
      .regex(/[0-9]/, 'Password must contain at least one number.'),
    confirm_password: z.string(),
    terms_accepted: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the Terms of Service and Privacy Policy.',
    }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { isAuthenticated, register: registerAccount } = useAuth();
  const { metadata } = useMetadata();
  const toast = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      email: '',
      student_id: '',
      faculty: '',
      department: '',
      academic_year: '',
      password: '',
      confirm_password: '',
      terms_accepted: false,
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    try {
      await registerAccount(values);
      toast.success('Account created! Welcome to your Student Workspace.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, 'Could not complete registration.'));
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-xl">
        <div className="flex justify-center">
          <BrandLogo to="/" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-bold tracking-tight text-slate-900">
          Create Your Student Profile
        </h1>
        <p className="mt-1.5 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Sign in
          </Link>
        </p>

        <div className="card-surface mt-6 p-6 sm:p-8">
          {serverError && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="full_name" className="block text-sm font-medium text-slate-700">
                  Full Name *
                </label>
                <input
                  id="full_name"
                  type="text"
                  placeholder="Ahmed Mohamed"
                  {...register('full_name')}
                  className="input-field mt-1"
                />
                {errors.full_name && (
                  <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="student_id" className="block text-sm font-medium text-slate-700">
                  Student ID <span className="text-xs text-slate-400">(optional)</span>
                </label>
                <input
                  id="student_id"
                  type="text"
                  placeholder="20220123"
                  {...register('student_id')}
                  className="input-field mt-1"
                />
                {errors.student_id && (
                  <p className="mt-1 text-xs text-red-600">{errors.student_id.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                University Email *
              </label>
              <input
                id="email"
                type="email"
                placeholder="student@psu.edu.eg"
                {...register('email')}
                className="input-field mt-1"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="faculty" className="block text-sm font-medium text-slate-700">
                  Faculty *
                </label>
                <select id="faculty" {...register('faculty')} className="input-field mt-1">
                  <option value="">Select Faculty</option>
                  {(metadata?.faculties || []).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                {errors.faculty && (
                  <p className="mt-1 text-xs text-red-600">{errors.faculty.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="academic_year" className="block text-sm font-medium text-slate-700">
                  Academic Year *
                </label>
                <select
                  id="academic_year"
                  {...register('academic_year')}
                  className="input-field mt-1"
                >
                  <option value="">Select Year</option>
                  {(metadata?.academic_years || []).map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                {errors.academic_year && (
                  <p className="mt-1 text-xs text-red-600">{errors.academic_year.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="department" className="block text-sm font-medium text-slate-700">
                Department *
              </label>
              <input
                id="department"
                type="text"
                placeholder="e.g., Computer & Control Engineering"
                {...register('department')}
                className="input-field mt-1"
              />
              {errors.department && (
                <p className="mt-1 text-xs text-red-600">{errors.department.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Password *
                </label>
                <div className="relative mt-1">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    {...register('password')}
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirm_password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Confirm Password *
                </label>
                <input
                  id="confirm_password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  {...register('confirm_password')}
                  className="input-field mt-1"
                />
                {errors.confirm_password && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirm_password.message}</p>
                )}
              </div>
            </div>

            <div className="pt-1">
              <label className="flex items-start gap-2.5 text-sm text-slate-600">
                <input
                  type="checkbox"
                  {...register('terms_accepted')}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="font-medium text-brand-600 hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="font-medium text-brand-600 hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.terms_accepted && (
                <p className="mt-1 text-xs text-red-600">{errors.terms_accepted.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
              <UserPlus className="h-4 w-4" />
              {isSubmitting ? 'Creating Profile...' : 'Create Your Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
