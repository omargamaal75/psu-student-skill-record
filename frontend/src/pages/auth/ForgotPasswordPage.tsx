import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';

import { BrandLogo } from '../../components/layout/BrandLogo';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/format';

const schema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

export function ForgotPasswordPage() {
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: { email: string }) => {
    setErrorMsg('');
    setSubmittedMsg('');
    try {
      const res = await authService.requestPasswordReset(values.email);
      setSubmittedMsg(res.detail);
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
        <h1 className="mt-6 text-center text-2xl font-bold text-slate-900">Reset Password</h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Enter your registered email address to receive reset instructions.
        </p>

        <div className="card-surface mt-6 p-6">
          {submittedMsg && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {submittedMsg}
            </div>
          )}
          {errorMsg && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700">
                University Email
              </label>
              <input
                id="reset-email"
                type="email"
                {...register('email')}
                className="input-field mt-1"
                placeholder="student@psu.edu.eg"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              <Mail className="h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Send Reset Instructions'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-600">
            <Link to="/login" className="font-medium text-brand-600 hover:underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
