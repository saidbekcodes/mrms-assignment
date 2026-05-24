import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, ShieldAlert } from 'lucide-react';
import apiClient from '../../api/client';
import type { Doctor, Patient } from '../../types';

const patientFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(5, 'Phone number must be at least 5 characters'),
  address: z.string().min(2, 'Address is required'),
  emergencyContact: z.string().min(2, 'Emergency contact is required'),
  assignedDoctorId: z.string().uuid('Please choose an assigned doctor'),
});

type PatientFormData = z.infer<typeof patientFormSchema>;

interface PatientFormProps {
  initialData?: Patient | null;
  onClose: () => void;
  onSubmitSuccess: (message: string) => void;
}

const toDateInputValue = (value?: string) => {
  if (!value) {
    return '';
  }
  return new Date(value).toISOString().slice(0, 10);
};

const PatientForm: React.FC<PatientFormProps> = ({ initialData, onClose, onSubmitSuccess }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = Boolean(initialData);

  const { data: doctors = [], isLoading: loadingDoctors } = useQuery({
    queryKey: ['patient-form-doctors'],
    queryFn: async () => {
      const response = await apiClient.get('/doctors', { params: { limit: 100 } });
      return response.data.data as Doctor[];
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      fullName: initialData?.fullName ?? '',
      dateOfBirth: toDateInputValue(initialData?.dateOfBirth),
      gender: initialData?.gender ?? '',
      email: initialData?.email ?? '',
      phone: initialData?.phone ?? '',
      address: initialData?.address ?? '',
      emergencyContact: initialData?.emergencyContact ?? '',
      assignedDoctorId: initialData?.assignedDoctorId ?? '',
    },
  });

  const onSubmit = async (data: PatientFormData) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      if (isEdit && initialData) {
        await apiClient.put(`/patients/${initialData.id}`, data);
        onSubmitSuccess('Patient record updated successfully');
      } else {
        await apiClient.post('/patients', data);
        onSubmitSuccess('Patient registered successfully');
      }
    } catch (err: unknown) {
      const message =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data?.message
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Unable to save patient record.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (hasError?: boolean) =>
    `block w-full px-4 py-2.5 bg-slate-50 border ${
      hasError ? 'border-red-500' : 'border-slate-200'
    } rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-lg">
            {isEdit ? 'Update Patient Record' : 'Register New Patient'}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-50">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <div className="flex gap-2 items-center rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-650">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
              <input {...register('fullName')} className={inputClass(Boolean(errors.fullName))} />
              {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Date of Birth</label>
              <input type="date" {...register('dateOfBirth')} className={inputClass(Boolean(errors.dateOfBirth))} />
              {errors.dateOfBirth && <p className="mt-1 text-xs text-red-400">{errors.dateOfBirth.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Gender</label>
              <select {...register('gender')} className={inputClass(Boolean(errors.gender))}>
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && <p className="mt-1 text-xs text-red-400">{errors.gender.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Assigned Doctor</label>
              <select
                {...register('assignedDoctorId')}
                disabled={loadingDoctors}
                className={inputClass(Boolean(errors.assignedDoctorId))}
              >
                <option value="">Choose doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.fullName} - {doctor.specialization}
                  </option>
                ))}
              </select>
              {errors.assignedDoctorId && <p className="mt-1 text-xs text-red-400">{errors.assignedDoctorId.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email</label>
              <input type="email" {...register('email')} className={inputClass(Boolean(errors.email))} />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone</label>
              <input {...register('phone')} className={inputClass(Boolean(errors.phone))} />
              {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Address</label>
            <textarea rows={2} {...register('address')} className={inputClass(Boolean(errors.address))} />
            {errors.address && <p className="mt-1 text-xs text-red-400">{errors.address.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Emergency Contact</label>
            <input {...register('emergencyContact')} className={inputClass(Boolean(errors.emergencyContact))} />
            {errors.emergencyContact && <p className="mt-1 text-xs text-red-400">{errors.emergencyContact.message}</p>}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-sm font-bold text-white shadow-md shadow-primary-500/10"
            >
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Register Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
