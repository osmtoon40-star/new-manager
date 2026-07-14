import React, { useEffect, useState } from 'react';
import { Outlet, useNavigate, NavLink } from 'react-router-dom';
import { Layers, LogOut, LayoutDashboard, UserCheck, ShieldAlert, Settings, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

export const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const data = localStorage.getItem('registered_employee');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        setUserRole(parsed.role || 'member');
      } catch { setUserRole('member'); }
    }
  }, []);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace('/api', '')
      : 'http://localhost:3001';
    const socket = io(socketUrl);
    const userId = (() => {
      try {
        const data = localStorage.getItem('registered_employee');
        if (data) return JSON.parse(data)._id || JSON.parse(data).id;
      } catch { return null; }
      return null;
    })();
    if (userId) socket.emit('register', userId);

    socket.on('blocked', () => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('registered_employee');
      localStorage.removeItem('employee_tasks');
      toast.error('Your account has been blocked by an administrator. You cannot access the system until your account is reactivated.', { duration: 8000 });
      navigate('/login?blocked=true');
    });

    return () => { socket.disconnect(); };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('registered_employee');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('employee_tasks');
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard className="h-4.5 w-4.5" />, label: 'Dashboard' },
    { to: '/admin', icon: <Users className="h-4.5 w-4.5" />, label: 'Admin', adminOnly: true },
    { to: '/profile', icon: <UserCheck className="h-4.5 w-4.5" />, label: 'My Profile', disabled: true },
    { to: '/compliance', icon: <ShieldAlert className="h-4.5 w-4.5" />, label: 'Compliance', disabled: true },
    { to: '/settings', icon: <Settings className="h-4.5 w-4.5" />, label: 'Settings', disabled: true },
  ];

  const visibleNavItems = navItems.filter(item => {
    if (item.adminOnly && userRole !== 'super-admin') return false;
    return true;
  });

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-200 flex-col justify-between shrink-0">
        <div className="flex flex-col gap-6">
          <div className="h-16 px-6 border-b border-slate-100 flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#0B2147] flex items-center justify-center shrink-0">
              <Layers className="h-[18px] w-[18px] text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-[15px] text-[#0F172A] leading-none tracking-tight">Task Manager</h1>
              <span className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">Portal</span>
            </div>
          </div>

          <nav className="flex flex-col gap-1 px-3">
            {visibleNavItems.map(({ to, icon, label, disabled }) =>
              disabled ? (
                <div
                  key={to}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold text-slate-400 opacity-70 cursor-not-allowed"
                >
                  {icon}
                  {label}
                </div>
              ) : (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150 ${
                      isActive
                        ? 'bg-[#0B2147] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {icon}
                  {label}
                </NavLink>
              )
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 text-[13.5px] font-semibold transition-all text-left cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="md:hidden h-14 bg-white border-b border-slate-200 flex items-center px-4 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-[#0B2147] flex items-center justify-center">
            <Layers className="h-4 w-4 text-white" />
          </div>
          <span className="ml-2.5 font-extrabold text-[15px] text-[#0F172A]">Task Manager</span>
        </header>

        <main className="flex-1 overflow-y-auto bg-slate-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;