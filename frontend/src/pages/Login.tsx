import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import { Lock, Mail, ShieldAlert, Activity } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const response = await apiClient.post('/auth/login', data);
      const { token, user } = response.data;
      login(token, user);
      navigate('/');
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Unable to connect to CareTrack server. Please check your connection.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Visual background details */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-900 rounded-full filter blur-3xl opacity-20 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-900 rounded-full filter blur-3xl opacity-20 translate-x-1/2 translate-y-1/2"></div>

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 shadow-lg shadow-primary-500/30 text-white mb-4">
            <Activity className="h-8 w-8 animate-pulse" />
          </div>
          <h2 className="mt-2 text-center text-3xl font-extrabold tracking-tight text-white font-sans">
            CareTrack Clinic
          </h2>
          <p className="mt-1 text-center text-sm text-slate-400">
            Medical Records Management System (MRMS)
          </p>
        </div>

        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/50 p-8 rounded-3xl shadow-xl shadow-slate-950/20">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {errorMsg && (
              <div className="flex gap-2 items-center rounded-xl bg-red-950/50 border border-red-800/30 p-4 text-sm text-red-400 animate-fade-in">
                <ShieldAlert className="h-5 w-5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-300">
                Email Address
              </label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register('register' in errors ? 'email' : 'email')} // type safety config
                  className={`block w-full pl-10 pr-3 py-3 bg-slate-900/60 border ${
                    errors.email ? 'border-red-500' : 'border-slate-700'
                  } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm`}
                  placeholder="admin@caretrack.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-300">
                Password
              </label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  {...register('password')}
                  className={`block w-full pl-10 pr-3 py-3 bg-slate-900/60 border ${
                    errors.password ? 'border-red-500' : 'border-slate-700'
                  } rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-primary-600 hover:bg-primary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-primary-500/20"
              >
                {isSubmitting ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Demo Accounts Display Card */}
        <div className="bg-slate-800/40 border border-slate-700/30 p-5 rounded-2xl text-xs text-slate-400 space-y-2">
          <p className="font-semibold text-slate-300 text-center uppercase tracking-wider mb-2">
            Demo Credentials
          </p>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-900/40 p-2 rounded-lg text-center">
              <span className="font-bold text-primary-400 block">Admin</span>
              <span>admin@caretrack.com</span>
              <span className="text-[10px] text-slate-500 block">AdminPass123!</span>
            </div>
            <div className="bg-slate-900/40 p-2 rounded-lg text-center">
              <span className="font-bold text-teal-400 block">Clinician</span>
              <span>clinician@caretrack.com</span>
              <span className="text-[10px] text-slate-500 block">ClinicianPass123!</span>
            </div>
            <div className="bg-slate-900/40 p-2 rounded-lg text-center">
              <span className="font-bold text-amber-400 block">Receptionist</span>
              <span>receptionist@caretrack.com</span>
              <span className="text-[10px] text-slate-500 block">ReceptionistPass123!</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
