import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/client";
import { Link } from "react-router-dom";
import {
  UserSquare2,
  Stethoscope,
  Activity,
  Plus,
  ArrowRight,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  // Fetch doctors list count
  const { data: doctorsData, isLoading: loadingDocs } = useQuery({
    queryKey: ["doctorsCount"],
    queryFn: async () => {
      const response = await apiClient.get("/doctors?limit=1");
      return response.data;
    },
    enabled: user?.role === "ADMIN" || user?.role === "RECEPTIONIST",
  });

  // Fetch patients list count
  const { data: patientsData, isLoading: loadingPatients } = useQuery({
    queryKey: ["patientsCount"],
    queryFn: async () => {
      const response = await apiClient.get("/patients?limit=5");
      return response.data;
    },
  });

  // Fetch diagnoses list count
  const { data: diagnosesData, isLoading: loadingDiagnoses } = useQuery({
    queryKey: ["diagnosesCount"],
    queryFn: async () => {
      const response = await apiClient.get("/diagnoses?limit=5");
      return response.data;
    },
  });

  const stats = [
    {
      name: "Total Registered Patients",
      value: patientsData?.pagination?.total ?? 0,
      icon: UserSquare2,
      color: "bg-blue-500 text-blue-500 border-blue-100",
      show: true,
    },
    {
      name: "Active Staff Doctors",
      value: doctorsData?.pagination?.total ?? 2, // fallback to seed count if restricted
      icon: Stethoscope,
      color: "bg-teal-500 text-teal-500 border-teal-100",
      show: user?.role === "ADMIN" || user?.role === "RECEPTIONIST",
    },
    {
      name: "Recorded Diagnoses",
      value: diagnosesData?.pagination?.total ?? 0,
      icon: Activity,
      color: "bg-red-500 text-red-500 border-red-100",
      show: true,
    },
  ];

  const isLoading =
    loadingPatients ||
    loadingDiagnoses ||
    (loadingDocs && (user?.role === "ADMIN" || user?.role === "RECEPTIONIST"));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 bg-slate-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
          <div className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
          <div className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
        </div>
        <div className="h-96 bg-white rounded-2xl border border-slate-100 animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-700 to-primary-600 p-8 shadow-xl text-white">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full filter blur-2xl translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm border border-white/15">
            <ShieldCheck className="h-4 w-4" /> Secure Clinic Access (
            {user?.role})
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Welcome back, {user?.fullName}!
          </h2>
          <p className="text-white/80 text-sm md:text-base leading-relaxed">
            CareTrack Clinic records console is fully synced. Select a module
            from the sidebar, search records, or use the quick actions below to
            manage medical history.
          </p>
        </div>
      </div>

      {/* Grid Counters */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats
          .filter((s) => s.show)
          .map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.name}
                className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between transition-all hover:translate-y-[-2px] hover:shadow-md"
              >
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                    {stat.name}
                  </span>
                  <span className="text-3xl font-extrabold text-slate-800 block">
                    {stat.value}
                  </span>
                </div>
                <div
                  className={`h-12 w-12 rounded-xl flex items-center justify-center ${stat.color} bg-opacity-10 border`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            );
          })}
      </div>

      {/* Action panel & recent activities */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Side: Recent Patients Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-850 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary-500" /> Recent
              Patients Directory
            </h3>
            <Link
              to="/patients"
              className="text-xs font-bold text-primary-600 hover:text-primary-500 flex items-center gap-1 transition-all"
            >
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="flex-1 overflow-x-auto">
            {patientsData?.data && patientsData.data.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">
                      Patient Name
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">
                      Gender
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">
                      Assigned Doctor
                    </th>
                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase">
                      Contact
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {patientsData.data.map((patient: any) => (
                    <tr key={patient.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4">
                        <Link
                          to={`/patients/${patient.id}`}
                          className="font-bold text-slate-700 hover:text-primary-600"
                        >
                          {patient.fullName}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {patient.gender}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-600">
                        {patient.assignedDoctor?.fullName || "Unassigned"}
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {patient.phone}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm">
                No registered patients found.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Quick Action Panels */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-850">
            Quick Administration Actions
          </h3>
          <div className="space-y-3">
            {/* Action 1: Register Patient */}
            {(user?.role === "ADMIN" || user?.role === "RECEPTIONIST") && (
              <Link
                to="/patients?new=true"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-primary-100 hover:bg-primary-50/20 transition-all group"
              >
                <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Plus className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <span className="block font-bold text-slate-700 group-hover:text-primary-600 text-sm">
                    Register New Patient
                  </span>
                  <span className="block text-xs text-slate-400">
                    Intake general patient records
                  </span>
                </div>
              </Link>
            )}

            {/* Action 2: Add Doctor */}
            {user?.role === "ADMIN" && (
              <Link
                to="/doctors?new=true"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-teal-100 hover:bg-teal-50/20 transition-all group"
              >
                <div className="h-10 w-10 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                  <Plus className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <span className="block font-bold text-slate-700 group-hover:text-teal-600 text-sm">
                    Add Medical Staff Doctor
                  </span>
                  <span className="block text-xs text-slate-400">
                    Create new doctor profile
                  </span>
                </div>
              </Link>
            )}

            {/* Action 3: Record Diagnosis */}
            {(user?.role === "ADMIN" || user?.role === "CLINICIAN") && (
              <Link
                to="/diagnoses?new=true"
                className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-red-100 hover:bg-red-50/20 transition-all group"
              >
                <div className="h-10 w-10 rounded-lg bg-red-100 text-red-650 flex items-center justify-center shrink-0">
                  <Plus className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <span className="block font-bold text-slate-700 group-hover:text-red-600 text-sm">
                    Record Patient Diagnosis
                  </span>
                  <span className="block text-xs text-slate-400">
                    Add medical diagnosis entry
                  </span>
                </div>
              </Link>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 leading-relaxed">
            <span className="font-bold text-slate-650 block mb-1">
              Clinic Access Permissions:
            </span>
            Your login account operates with{" "}
            <strong className="text-slate-700 font-semibold">
              {user?.role}
            </strong>{" "}
            security permissions. All audit actions are logged automatically.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
