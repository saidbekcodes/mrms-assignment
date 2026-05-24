import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../api/client';
import DoctorForm from './DoctorForm';
import {
  Search,
  Filter,
  Plus,
  Stethoscope,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldAlert,
  CheckCircle
} from 'lucide-react';

const DoctorList: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();

  // Search, filter, pagination states
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const limit = 6;

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editDoctorData, setEditDoctorData] = useState<any | null>(null);

  // Notification states
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Open creation modal automatically if "?new=true" is passed in URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('new') === 'true' && user?.role === 'ADMIN') {
      setIsFormOpen(true);
    }
  }, [location, user]);

  // Fetch doctors list
  const { data, isLoading } = useQuery({
    queryKey: ['doctors', debouncedSearch, department, page],
    queryFn: async () => {
      const response = await apiClient.get('/doctors', {
        params: {
          page,
          limit,
          search: debouncedSearch,
          department,
        },
      });
      return response.data;
    },
  });

  // Delete doctor mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/doctors/${id}`);
      return response.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      setSuccessMsg(res.message || 'Doctor deleted successfully');
      setTimeout(() => setSuccessMsg(null), 4000);
    },
    onError: (err: any) => {
      if (err.response && err.response.data && err.response.data.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Failed to delete doctor record.');
      }
      setTimeout(() => setErrorMsg(null), 5000);
    },
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete the profile of ${name}?`)) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormSuccess = (msg: string) => {
    setIsFormOpen(false);
    setEditDoctorData(null);
    queryClient.invalidateQueries({ queryKey: ['doctors'] });
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleEditClick = (doctor: any) => {
    setEditDoctorData(doctor);
    setIsFormOpen(true);
  };

  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <div className="space-y-6">
      {/* Alert Banners */}
      {successMsg && (
        <div className="flex gap-2 items-center rounded-xl bg-teal-50 border border-teal-200 p-4 text-sm text-teal-650 animate-fade-in shadow-sm">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex gap-2 items-center rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-650 animate-fade-in shadow-sm">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Actions and Controls Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex-1 max-w-md relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            className="block w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm"
            placeholder="Search doctors by name, specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              className="appearance-none block pl-4 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white text-sm"
            >
              <option value="">All Departments</option>
              <option value="Diagnostics">Diagnostics</option>
              <option value="Surgery">Surgery</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Emergency">Emergency</option>
              <option value="Internal Medicine">Internal Medicine</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <Filter className="h-4 w-4" />
            </div>
          </div>

          {user?.role === 'ADMIN' && (
            <button
              onClick={() => {
                setEditDoctorData(null);
                setIsFormOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-bold shadow-md shadow-primary-500/10 transition-all"
            >
              <Plus className="h-4 w-4" /> Add Doctor
            </button>
          )}
        </div>
      </div>

      {/* Grid of Doctor Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : data?.data && data.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.data.map((doctor: any) => (
            <div
              key={doctor.id}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md hover:translate-y-[-2px] transition-all"
            >
              <div className="p-6 flex-1 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-650 shrink-0">
                    <Stethoscope className="h-6 w-6" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-extrabold text-slate-800 text-base truncate">{doctor.fullName}</h4>
                    <span className="inline-block text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 mt-1 uppercase">
                      {doctor.department}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-sm text-slate-500">
                  <p className="truncate">
                    <strong className="text-slate-650 font-semibold">Specialization:</strong> {doctor.specialization}
                  </p>
                  <p className="truncate">
                    <strong className="text-slate-650 font-semibold">Email:</strong> {doctor.email}
                  </p>
                  <p className="truncate">
                    <strong className="text-slate-650 font-semibold">Phone:</strong> {doctor.phone}
                  </p>
                  <p className="truncate">
                    <strong className="text-slate-650 font-semibold">Office:</strong> {doctor.contactInfo}
                  </p>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="bg-slate-50/80 px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <Link
                  to={`/doctors/${doctor.id}`}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" /> Details
                </Link>

                {user?.role === 'ADMIN' && (
                  <>
                    <button
                      onClick={() => handleEditClick(doctor)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-primary-600 hover:bg-primary-50"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(doctor.id, doctor.fullName)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-12 text-center border border-slate-100 rounded-2xl shadow-sm text-slate-400 space-y-2">
          <Stethoscope className="h-10 w-10 mx-auto text-slate-300" />
          <h4 className="font-bold text-slate-700">No Doctors Found</h4>
          <p className="text-sm">We couldn't find any doctor matching your search/filters.</p>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-sm font-semibold text-slate-500">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-40 enabled:hover:bg-slate-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-1.5 border border-slate-200 rounded-lg disabled:opacity-40 enabled:hover:bg-slate-50"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Modal/Drawer Container */}
      {isFormOpen && (
        <DoctorForm
          initialData={editDoctorData}
          onClose={() => {
            setIsFormOpen(false);
            setEditDoctorData(null);
          }}
          onSubmitSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

export default DoctorList;
