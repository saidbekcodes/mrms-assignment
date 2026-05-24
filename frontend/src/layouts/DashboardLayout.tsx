import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  UserSquare2,
  Stethoscope,
  LogOut,
  Menu,
  X,
  Activity,
  ChevronRight
} from 'lucide-react';

const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-500/10 text-red-500 border border-red-500/20';
      case 'CLINICIAN':
        return 'bg-teal-500/10 text-teal-500 border border-teal-500/20';
      case 'RECEPTIONIST':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-500 border border-slate-500/20';
    }
  };

  // Define sidebar navigation items based on User Role
  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'CLINICIAN', 'RECEPTIONIST'],
    },
    {
      name: 'Doctors',
      path: '/doctors',
      icon: Stethoscope,
      roles: ['ADMIN', 'RECEPTIONIST'], // Clinician does not need doctor list
    },
    {
      name: 'Patients',
      path: '/patients',
      icon: UserSquare2,
      roles: ['ADMIN', 'CLINICIAN', 'RECEPTIONIST'],
    },
    {
      name: 'Diagnoses',
      path: '/diagnoses',
      icon: Users,
      roles: ['ADMIN', 'CLINICIAN', 'RECEPTIONIST'], // Receptionist view-only
    },
  ];

  const allowedNavItems = navigationItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar - Desktop Layout */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-sidebar-background text-sidebar-text shrink-0 shadow-lg relative z-20">
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
          <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-primary-600 text-white">
            <Activity className="h-5 w-5 animate-pulse" />
          </div>
          <span className="font-extrabold text-lg tracking-wider text-white">CareTrack</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {allowedNavItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/10'
                    : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.name}</span>
                {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
              </Link>
            );
          })}
        </nav>

        {/* User Card inside Sidebar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center gap-3 px-2 py-3 rounded-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-900 border border-primary-750 text-primary-400 font-extrabold text-sm uppercase">
              {user?.fullName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <span className="block font-bold text-sm truncate">{user?.fullName}</span>
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${getRoleBadgeColor(user?.role || '')}`}>
                {user?.role}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-muted hover:bg-red-500/10 hover:text-red-500 transition-all font-semibold text-sm mt-3"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 z-10 shrink-0">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-all"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="hidden md:block">
            <h1 className="text-lg font-bold text-slate-800">
              {location.pathname === '/' ? 'Overview Dashboard' : 
               location.pathname.startsWith('/doctors') ? 'Doctors Directory' :
               location.pathname.startsWith('/patients') ? 'Patients Database' :
               location.pathname.startsWith('/diagnoses') ? 'Diagnosis Records' : 'CareTrack Portal'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="block font-semibold text-slate-800 text-sm">{user?.fullName}</span>
              <span className="block text-xs text-slate-400">{user?.email}</span>
            </div>
            <div className="h-10 w-10 flex items-center justify-center rounded-full bg-slate-150 border border-slate-200 text-slate-600 font-bold uppercase md:flex hidden">
              {user?.fullName.charAt(0)}
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          {/* Sidebar Drawer */}
          <aside className="relative flex w-64 max-w-xs flex-col bg-sidebar-background text-sidebar-text shadow-xl">
            <div className="absolute top-0 right-0 p-4">
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-lg text-sidebar-muted hover:bg-sidebar-hover hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
              <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-primary-600 text-white">
                <Activity className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-lg tracking-wider text-white">CareTrack</span>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
              {allowedNavItems.map((item) => {
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm ${
                      isActive
                        ? 'bg-primary-600 text-white shadow-lg'
                        : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800">
              <div className="flex items-center gap-3 px-2 py-3 rounded-xl">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-900 text-primary-400 font-extrabold text-sm uppercase">
                  {user?.fullName.charAt(0)}
                </div>
                <div>
                  <span className="block font-bold text-sm truncate">{user?.fullName}</span>
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${getRoleBadgeColor(user?.role || '')}`}>
                    {user?.role}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-muted hover:bg-red-500/10 hover:text-red-500 transition-all font-semibold text-sm mt-3"
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
