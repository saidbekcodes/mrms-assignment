import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import apiClient from '../../api/client';
import { X, ShieldAlert } from 'lucide-react';

const doctorFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  specialization: z.string().min(2, 'Specialization must be at least 2 characters'),
  department: z.string().min(2, 'Department must be at least 2 characters'),
  contactInfo: z.string().min(2, 'Contact info must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number must be at least 5 characters'),
});

type DoctorFormData = z.infer<typeof doctorFormSchema>;

interface DoctorFormProps {
  initialData?: any;
  onClose: () => void;
  onSubmitSuccess: (message: string) => void;
}

const DoctorForm: React.FC<DoctorFormProps> = ({ initialData, onClose, onSubmitSuccess }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!initialData;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DoctorFormData>({
    resolver: zodResolver(doctorFormSchema),
    defaultValues: initialData || {
      fullName: '',
      specialization: '',
      department: '',
      contactInfo: '',
      email: '',
      phone: '',
    },
  });

  const onSubmit = async (data: DoctorFormData) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      if (isEdit) {
        await apiClient.put(`/doctors/${initialData.id}`, data);
        onSubmitSuccess('Doctor updated successfully');
      } else {
        await apiClient.post('/doctors', data);
        onSubmitSuccess('Doctor added successfully');
      }
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-lg">
            {isEdit ? 'Modify Doctor Profile' : 'Register New Doctor'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-50">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-4">
          {errorMsg && (
            <div className="flex gap-2 items-center rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-650 animate-fade-in">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                {...register('fullName')}
                className={`block w-full px-4 py-2.5 bg-slate-50 border ${
                  errors.fullName ? 'border-red-500' : 'border-slate-200'
                } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`}
                placeholder="Dr. Bruce Banner"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Specialization
                </label>
                <input
                  type="text"
                  {...register('specialization')}
                  className={`block w-full px-4 py-2.5 bg-slate-50 border ${
                    errors.specialization ? 'border-red-500' : 'border-slate-200'
                  } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`}
                  placeholder="Cardiology"
                />
                {errors.specialization && (
                  <p className="mt-1 text-xs text-red-400">{errors.specialization.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Department
                </label>
                <input
                  type="text"
                  {...register('department')}
                  className={`block w-full px-4 py-2.5 bg-slate-50 border ${
                    errors.department ? 'border-red-500' : 'border-slate-200'
                  } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`}
                  placeholder="Cardiovascular"
                />
                {errors.department && (
                  <p className="mt-1 text-xs text-red-400">{errors.department.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className={`block w-full px-4 py-2.5 bg-slate-50 border ${
                    errors.email ? 'border-red-500' : 'border-slate-200'
                  } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`}
                  placeholder="banner@caretrack.com"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  {...register('phone')}
                  className={`block w-full px-4 py-2.5 bg-slate-50 border ${
                    errors.phone ? 'border-red-500' : 'border-slate-200'
                  } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`}
                  placeholder="555-0143"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                Office / Contact Info
              </label>
              <textarea
                rows={2}
                {...register('contactInfo')}
                className={`block w-full px-4 py-2.5 bg-slate-50 border ${
                  errors.contactInfo ? 'border-red-500' : 'border-slate-200'
                } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`}
                placeholder="Office 301, 3rd Floor, West Wing"
              />
              {errors.contactInfo && (
                <p className="mt-1 text-xs text-red-400">{errors.contactInfo.message}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-sm font-bold text-white shadow-md shadow-primary-500/10 flex items-center gap-2"
            >
              {isSubmitting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : isEdit ? (
                'Save Changes'
              ) : (
                'Add Staff Doctor'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorForm;
