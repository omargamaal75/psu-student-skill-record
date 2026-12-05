import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';

import { BrandLogo } from '../../components/layout/BrandLogo';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/format';

const schema = z
  .object({
    new_password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirm_new_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_new_password, {
    message: 'Passwords do not match.',
    path: ['confirm_new_password'],
  });

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [errorMsg, setErrorMsg] = useState('');

  const uid = params.get('uid') || '';
  const token = params.get('token') || '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ new_password: string; confirm_new_password: string }>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: { new_password: string; confirm_new_password: string }) => {
    setErrorMsg('');
    try {
      await authService.confirmPasswordReset({
        uid,
        token,
        ...values,
      });
      toast.success('Password reset successfully. Please sign in.');
      navigate('/login');
    } catch (err) {
      setErrorMsg(extractApiError(err));
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="flex justify-center">
          <BrandLogo to="/" />
        </div>
        <h1 className="mt-6 text-center text-2xl font-bold text-slate-900">Choose New Password</h1>

        <div className="card-surface mt-6 p-6">
          {!uid || !token ? (
            <div className="text-center text-sm text-red-600">
              Invalid password reset link.{' '}
              <Link to="/forgot-password" className="underline">
                Request a new link
              </Link>
              .
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {errorMsg && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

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
                  <p className="mt-1 text-xs text-red-600">
                    {errors.confirm_new_password.message}
                  </p>
                )}
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                <KeyRound className="h-4 w-4" />
                {isSubmitting ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
