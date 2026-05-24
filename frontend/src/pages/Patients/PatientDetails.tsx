import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Activity, ArrowLeft, Calendar, Mail, Phone, Stethoscope, UserSquare2 } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { Patient } from '../../types';

const severityClass = {
  MILD: 'bg-emerald-50 text-emerald-650 border-emerald-100',
  MODERATE: 'bg-amber-50 text-amber-650 border-amber-100',
  SEVERE: 'bg-red-50 text-red-650 border-red-100',
};

const PatientDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const canAddDiagnosis = user?.role === 'ADMIN' || user?.role === 'CLINICIAN';

  const { data: patient, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: async () => {
      const response = await apiClient.get(`/patients/${id}`);
      return response.data.data as Patient;
    },
    enabled: Boolean(id),
  });

  if (isLoading) {
    return <div className="h-96 bg-white rounded-2xl border border-slate-100 animate-pulse" />;
  }

  if (!patient) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 text-slate-400 space-y-4">
        <UserSquare2 className="h-12 w-12 mx-auto text-slate-300" />
        <h3 className="text-lg font-bold text-slate-700">Patient Not Found</h3>
        <Link to="/patients" className="text-primary-600 font-bold text-sm inline-flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to patients
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link to="/patients" className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-primary-600">
        <ArrowLeft className="h-4 w-4" /> Back to patients
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6 self-start">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
            <div className="h-16 w-16 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600">
              <UserSquare2 className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">{patient.fullName}</h2>
              <p className="text-sm text-slate-400">{patient.gender}</p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-slate-400" />
              <span className="font-semibold text-slate-700">{new Date(patient.dateOfBirth).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-slate-400" />
              <span className="font-semibold text-slate-700 break-all">{patient.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-slate-400" />
              <span className="font-semibold text-slate-700">{patient.phone}</span>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
              <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Address</span>
              <p className="font-semibold text-slate-700">{patient.address}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
              <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Emergency Contact</span>
              <p className="font-semibold text-slate-700">{patient.emergencyContact}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-850 flex items-center gap-2 mb-4">
              <Stethoscope className="h-5 w-5 text-teal-600" /> Assigned Doctor
            </h3>
            {patient.assignedDoctor ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-extrabold text-slate-800">{patient.assignedDoctor.fullName}</p>
                  <p className="text-sm text-slate-500">{patient.assignedDoctor.specialization} - {patient.assignedDoctor.department}</p>
                  <p className="text-xs text-slate-400">{patient.assignedDoctor.email} | {patient.assignedDoctor.phone}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No doctor assigned.</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-850 flex items-center gap-2">
                <Activity className="h-5 w-5 text-red-500" /> Diagnosis History
              </h3>
              {canAddDiagnosis && (
                <Link to={`/diagnoses?patientId=${patient.id}&new=true`} className="text-xs font-bold text-primary-600 hover:text-primary-500">
                  Add diagnosis
                </Link>
              )}
            </div>
            {patient.diagnoses?.length ? (
              <div className="divide-y divide-slate-100">
                {patient.diagnoses.map((diagnosis) => (
                  <div key={diagnosis.id} className="p-6 space-y-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-extrabold text-slate-800">{diagnosis.diagnosisName}</p>
                        <p className="text-xs font-bold text-slate-400 uppercase">{diagnosis.icdCode}</p>
                      </div>
                      <span className={`self-start rounded-full border px-2.5 py-1 text-xs font-bold ${severityClass[diagnosis.severity]}`}>
                        {diagnosis.severity}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">{diagnosis.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400">No diagnosis records have been added for this patient.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;
