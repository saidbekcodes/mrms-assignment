import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldAlert, X } from 'lucide-react';
import apiClient from '../../api/client';
import type { Diagnosis, Patient, Severity } from '../../types';

const diagnosisFormSchema = z.object({
  icdCode: z.string().min(3, 'ICD code must be at least 3 characters'),
  diagnosisName: z.string().min(2, 'Diagnosis name must be at least 2 characters'),
  description: z.string().min(2, 'Description is required'),
  severity: z.enum(['MILD', 'MODERATE', 'SEVERE']),
  patientId: z.string().uuid('Please choose a patient'),
});

type DiagnosisFormData = z.infer<typeof diagnosisFormSchema>;

interface DiagnosisFormProps {
  initialData?: Diagnosis | null;
  defaultPatientId?: string | null;
  onClose: () => void;
  onSubmitSuccess: (message: string) => void;
}

const DiagnosisForm: React.FC<DiagnosisFormProps> = ({ initialData, defaultPatientId, onClose, onSubmitSuccess }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = Boolean(initialData);

  const { data: patients = [], isLoading: loadingPatients } = useQuery({
    queryKey: ['diagnosis-form-patients'],
    queryFn: async () => {
      const response = await apiClient.get('/patients', { params: { limit: 100 } });
      return response.data.data as Patient[];
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DiagnosisFormData>({
    resolver: zodResolver(diagnosisFormSchema),
    defaultValues: {
      icdCode: initialData?.icdCode ?? '',
      diagnosisName: initialData?.diagnosisName ?? '',
      description: initialData?.description ?? '',
      severity: initialData?.severity ?? 'MILD',
      patientId: initialData?.patientId ?? defaultPatientId ?? '',
    },
  });

  const onSubmit = async (data: DiagnosisFormData) => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      if (isEdit && initialData) {
        await apiClient.put(`/diagnoses/${initialData.id}`, data);
        onSubmitSuccess('Diagnosis updated successfully');
      } else {
        await apiClient.post('/diagnoses', data);
        onSubmitSuccess('Diagnosis recorded successfully');
      }
    } catch (err: unknown) {
      const message =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data?.message
          ? (err as { response: { data: { message: string } } }).response.data.message
          : 'Unable to save diagnosis record.';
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
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-lg">
            {isEdit ? 'Update Diagnosis' : 'Record Diagnosis'}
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

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Patient</label>
            <select {...register('patientId')} disabled={loadingPatients} className={inputClass(Boolean(errors.patientId))}>
              <option value="">Choose patient</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.fullName} - {patient.assignedDoctor?.fullName || 'Unassigned'}
                </option>
              ))}
            </select>
            {errors.patientId && <p className="mt-1 text-xs text-red-400">{errors.patientId.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">ICD Code</label>
              <input {...register('icdCode')} className={inputClass(Boolean(errors.icdCode))} placeholder="J06.9" />
              {errors.icdCode && <p className="mt-1 text-xs text-red-400">{errors.icdCode.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Severity</label>
              <select {...register('severity')} className={inputClass(Boolean(errors.severity))}>
                {(['MILD', 'MODERATE', 'SEVERE'] as Severity[]).map((severity) => (
                  <option key={severity} value={severity}>{severity}</option>
                ))}
              </select>
              {errors.severity && <p className="mt-1 text-xs text-red-400">{errors.severity.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Diagnosis Name</label>
            <input {...register('diagnosisName')} className={inputClass(Boolean(errors.diagnosisName))} />
            {errors.diagnosisName && <p className="mt-1 text-xs text-red-400">{errors.diagnosisName.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Clinical Description</label>
            <textarea rows={4} {...register('description')} className={inputClass(Boolean(errors.description))} />
            {errors.description && <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>}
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
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Record Diagnosis'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DiagnosisForm;
