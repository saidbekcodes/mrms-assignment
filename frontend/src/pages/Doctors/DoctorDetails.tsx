import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../../api/client';
import {
  ArrowLeft,
  Stethoscope,
  Mail,
  Phone,
  MapPin,
  Users,
  ChevronRight,
  UserSquare2
} from 'lucide-react';

const DoctorDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Query Doctor Details
  const { data: doctorRes, isLoading: loadingDoctor } = useQuery({
    queryKey: ['doctor', id],
    queryFn: async () => {
      const response = await apiClient.get(`/doctors/${id}`);
      return response.data.data;
    },
  });

  // Query Patients assigned to this Doctor
  const { data: patientsRes, isLoading: loadingPatients } = useQuery({
    queryKey: ['doctor-patients', id],
    queryFn: async () => {
      const response = await apiClient.get(`/patients?assignedDoctorId=${id}`);
      return response.data.data;
    },
  });

  const isLoading = loadingDoctor || loadingPatients;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded animate-pulse"></div>
        <div className="h-48 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
        <div className="h-64 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  if (!doctorRes) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 text-slate-400 space-y-4">
        <Stethoscope className="h-12 w-12 mx-auto text-slate-300" />
        <h3 className="text-lg font-bold text-slate-700">Doctor Profile Not Found</h3>
        <Link to="/doctors" className="text-primary-600 font-bold text-sm inline-flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Staff Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back link */}
      <div>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-primary-600 transition-all"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Staff Directory
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Side: Doctor Card Details */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6 self-start">
          <div className="flex flex-col items-center text-center space-y-3 pb-6 border-b border-slate-100">
            <div className="h-20 w-20 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-650 shrink-0">
              <Stethoscope className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-800">{doctorRes.fullName}</h3>
              <span className="inline-block text-xs font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-650 mt-1 uppercase">
                {doctorRes.department}
              </span>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Specialization</span>
                <span className="font-semibold text-slate-700">{doctorRes.specialization}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div className="overflow-hidden">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</span>
                <span className="font-semibold text-slate-700 block truncate">{doctorRes.email}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Contact</span>
                <span className="font-semibold text-slate-700">{doctorRes.phone}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Office Info</span>
                <span className="font-semibold text-slate-700">{doctorRes.contactInfo}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Assigned Patients List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-850 flex items-center gap-2">
              <UserSquare2 className="h-5 w-5 text-primary-500" /> Assigned Clinic Patients ({patientsRes?.length || 0})
            </h3>
          </div>

          <div className="flex-1">
            {patientsRes && patientsRes.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {patientsRes.map((patient: any) => (
                  <div key={patient.id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold shrink-0 uppercase">
                        {patient.fullName.charAt(0)}
                      </div>
                      <div>
                        <Link to={`/patients/${patient.id}`} className="font-bold text-slate-700 hover:text-primary-600 block">
                          {patient.fullName}
                        </Link>
                        <span className="text-xs text-slate-400">
                          DOB: {new Date(patient.dateOfBirth).toLocaleDateString()} | Gender: {patient.gender}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/patients/${patient.id}`}
                      className="p-2 border border-slate-200 hover:border-primary-100 hover:bg-primary-50/20 text-slate-400 hover:text-primary-600 rounded-xl transition-all"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-450 space-y-2">
                <Users className="h-10 w-10 mx-auto text-slate-200" />
                <p className="font-bold text-slate-500">No Patients Assigned</p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  This doctor has no active patients assigned to them. Patients registered by receptionists can be assigned to this doctor.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetails;
