import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { Activity, CheckCircle, ChevronLeft, ChevronRight, Edit2, Filter, Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { Diagnosis, PaginatedResponse, Severity } from '../../types';
import DiagnosisForm from './DiagnosisForm';

const severityClass = {
  MILD: 'bg-emerald-50 text-emerald-650 border-emerald-100',
  MODERATE: 'bg-amber-50 text-amber-650 border-amber-100',
  SEVERE: 'bg-red-50 text-red-650 border-red-100',
};

const DiagnosisList: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const [patientId, setPatientId] = useState(params.get('patientId') || '');
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editDiagnosisData, setEditDiagnosisData] = useState<Diagnosis | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const limit = 8;

  const canModify = user?.role === 'ADMIN' || user?.role === 'CLINICIAN';

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const nextParams = new URLSearchParams(location.search);
    setPatientId(nextParams.get('patientId') || '');
    if (nextParams.get('new') === 'true' && canModify) {
      setEditDiagnosisData(null);
      setIsFormOpen(true);
    }
  }, [location.search, canModify]);

  const { data, isLoading } = useQuery({
    queryKey: ['diagnoses', debouncedSearch, severity, patientId, page],
    queryFn: async () => {
      const response = await apiClient.get('/diagnoses', {
        params: { page, limit, search: debouncedSearch, severity, patientId },
      });
      return response.data as PaginatedResponse<Diagnosis>;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/diagnoses/${id}`);
      return response.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['diagnoses'] });
      queryClient.invalidateQueries({ queryKey: ['diagnosesCount'] });
      setSuccessMsg(res.message || 'Diagnosis deleted successfully');
      setTimeout(() => setSuccessMsg(null), 4000);
    },
    onError: () => {
      setErrorMsg('Failed to delete diagnosis record.');
      setTimeout(() => setErrorMsg(null), 5000);
    },
  });

  const handleFormSuccess = (message: string) => {
    setIsFormOpen(false);
    setEditDiagnosisData(null);
    queryClient.invalidateQueries({ queryKey: ['diagnoses'] });
    queryClient.invalidateQueries({ queryKey: ['diagnosesCount'] });
    queryClient.invalidateQueries({ queryKey: ['patient'] });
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

      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 max-w-lg relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm"
              placeholder="Search ICD code, diagnosis, or description..."
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={severity}
              onChange={(event) => {
                setSeverity(event.target.value);
                setPage(1);
              }}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Severities</option>
              {(['MILD', 'MODERATE', 'SEVERE'] as Severity[]).map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <Filter className="h-4 w-4 text-slate-400" />
            {canModify && (
              <button
                onClick={() => {
                  setEditDiagnosisData(null);
                  setIsFormOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-bold shadow-md shadow-primary-500/10"
              >
                <Plus className="h-4 w-4" /> Record Diagnosis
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
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Diagnosis</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Patient</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Severity</th>
                <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">Description</th>
                {canModify && <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={canModify ? 5 : 4} className="px-6 py-12 text-center text-slate-400">Loading diagnosis records...</td>
                </tr>
              ) : data?.data.length ? (
                data.data.map((diagnosis) => (
                  <tr key={diagnosis.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-700">{diagnosis.diagnosisName}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase">{diagnosis.icdCode}</div>
                    </td>
                    <td className="px-6 py-4">
                      {diagnosis.patient ? (
                        <Link to={`/patients/${diagnosis.patient.id}`} className="font-semibold text-primary-600 hover:text-primary-500">
                          {diagnosis.patient.fullName}
                        </Link>
                      ) : (
                        <span className="text-slate-400">Unknown patient</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${severityClass[diagnosis.severity]}`}>
                        {diagnosis.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 max-w-md">
                      <p className="line-clamp-2">{diagnosis.description}</p>
                    </td>
                    {canModify && (
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditDiagnosisData(diagnosis);
                              setIsFormOpen(true);
                            }}
                            className="p-2 rounded-lg border border-slate-200 text-primary-600 hover:bg-primary-50"
                            title="Edit diagnosis"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete diagnosis ${diagnosis.icdCode}?`)) {
                                deleteMutation.mutate(diagnosis.id);
                              }
                            }}
                            className="p-2 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                            title="Delete diagnosis"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={canModify ? 5 : 4} className="px-6 py-12 text-center text-slate-400">
                    <Activity className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    No diagnosis records match the current search or filters.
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
        <DiagnosisForm
          initialData={editDiagnosisData}
          defaultPatientId={patientId || null}
          onClose={() => {
            setIsFormOpen(false);
            setEditDiagnosisData(null);
          }}
          onSubmitSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

export default DiagnosisList;
