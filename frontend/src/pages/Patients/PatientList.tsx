import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, ChevronLeft, ChevronRight, Edit2, Eye, Filter, Plus, Search, ShieldAlert, Trash2, UserSquare2 } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { Doctor, PaginatedResponse, Patient } from '../../types';
import PatientForm from './PatientForm';

const PatientList: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [gender, setGender] = useState('');
  const [assignedDoctorId, setAssignedDoctorId] = useState('');
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editPatientData, setEditPatientData] = useState<Patient | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const limit = 8;

  const canCreate = user?.role === 'ADMIN' || user?.role === 'RECEPTIONIST';
  const canEdit = user?.role === 'ADMIN' || user?.role === 'CLINICIAN' || user?.role === 'RECEPTIONIST';
  const canDelete = user?.role === 'ADMIN';

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('new') === 'true' && canCreate) {
      setEditPatientData(null);
      setIsFormOpen(true);
    }
  }, [location.search, canCreate]);

  const { data, isLoading } = useQuery({
    queryKey: ['patients', debouncedSearch, gender, assignedDoctorId, page],
    queryFn: async () => {
      const response = await apiClient.get('/patients', {
        params: { page, limit, search: debouncedSearch, gender, assignedDoctorId },
      });
      return response.data as PaginatedResponse<Patient>;
    },
  });

  const { data: doctors = [] } = useQuery({
    queryKey: ['patient-filter-doctors'],
    queryFn: async () => {
      const response = await apiClient.get('/doctors', { params: { limit: 100 } });
      return response.data.data as Doctor[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/patients/${id}`);
      return response.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      setSuccessMsg(res.message || 'Patient deleted successfully');
      setTimeout(() => setSuccessMsg(null), 4000);
    },
    onError: () => {
      setErrorMsg('Failed to delete patient record.');
      setTimeout(() => setErrorMsg(null), 5000);
    },
  });

  const handleFormSuccess = (message: string) => {
    setIsFormOpen(false);
    setEditPatientData(null);
    queryClient.invalidateQueries({ queryKey: ['patients'] });
    queryClient.invalidateQueries({ queryKey: ['patientsCount'] });
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const totalPages = data?.pagination.totalPages || 1;

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="flex gap-2 items-center rounded-xl bg-teal-50 border border-teal-200 p-4 text-sm text-teal-650 shadow-sm">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex gap-2 items-center rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-650 shadow-sm">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 max-w-lg relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm"
              placeholder="Search patients by name, email, or phone..."
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={gender}
              onChange={(event) => {
                setGender(event.target.value);
                setPage(1);
              }}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
            <select
              value={assignedDoctorId}
              onChange={(event) => {
                setAssignedDoctorId(event.target.value);
                setPage(1);
              }}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Doctors</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.fullName}
                </option>
              ))}
            </select>
            <Filter className="h-4 w-4 text-slate-400" />
            {canCreate && (
              <button
                onClick={() => {
                  setEditPatientData(null);
                  setIsFormOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-bold shadow-md shadow-primary-500/10"
              >
                <Plus className="h-4 w-4" /> Register Patient
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Patient</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Assigned Doctor</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Contact</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Gender</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">Loading patient records...</td>
                </tr>
              ) : data?.data.length ? (
                data.data.map((patient) => (
                  <tr key={patient.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <Link to={`/patients/${patient.id}`} className="font-bold text-slate-700 hover:text-primary-600">
                        {patient.fullName}
                      </Link>
                      <div className="text-xs text-slate-400">DOB {new Date(patient.dateOfBirth).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{patient.assignedDoctor?.fullName || 'Unassigned'}</td>
                    <td className="px-6 py-4 text-slate-500">
                      <div>{patient.phone}</div>
                      <div className="text-xs">{patient.email}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{patient.gender}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link to={`/patients/${patient.id}`} className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50" title="View profile">
                          <Eye className="h-4 w-4" />
                        </Link>
                        {canEdit && (
                          <button
                            onClick={() => {
                              setEditPatientData(patient);
                              setIsFormOpen(true);
                            }}
                            className="p-2 rounded-lg border border-slate-200 text-primary-600 hover:bg-primary-50"
                            title="Edit patient"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete ${patient.fullName}'s record?`)) {
                                deleteMutation.mutate(patient.id);
                              }
                            }}
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                            title="Delete patient"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <UserSquare2 className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    No patients match the current search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-sm font-semibold text-slate-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1} className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-40 enabled:hover:bg-slate-50">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button onClick={() => setPage((p) => Math.min(p + 1, totalPages))} disabled={page === totalPages} className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-40 enabled:hover:bg-slate-50">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <PatientForm
          initialData={editPatientData}
          onClose={() => {
            setIsFormOpen(false);
            setEditPatientData(null);
          }}
          onSubmitSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

export default PatientList;
