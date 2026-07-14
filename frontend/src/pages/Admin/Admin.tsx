import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldOff, Loader2, Search, Users, Mail, Calendar, Ban, CheckCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getUsers, blockUser, unblockUser } from '../../services/authService';
import type { AdminUser } from '../../types';

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmUser, setConfirmUser] = useState<AdminUser | null>(null);
  const [confirmAction, setConfirmAction] = useState<'block' | 'unblock' | null>(null);
  const [actionPending, setActionPending] = useState(false);

  useEffect(() => {
    const employee = localStorage.getItem('registered_employee');
    if (!employee) { navigate('/login'); return; }
    try {
      const parsed = JSON.parse(employee);
      if (parsed.role !== 'super-admin') { toast.error('Access denied. Super admins only.'); navigate('/dashboard'); return; }
    } catch { navigate('/login'); return; }
    fetchUsers();
  }, [navigate]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      if (res.success) setUsers(res.data.users || []);
    } catch (err: any) {
      if (err?.response?.status === 403 || err?.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        navigate('/login');
      } else {
        toast.error('Failed to load users.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmUser || !confirmAction) return;
    setActionPending(true);
    try {
      if (confirmAction === 'block') {
        await blockUser(confirmUser._id);
        toast.success(`${confirmUser.firstName} ${confirmUser.lastName} has been blocked.`);
      } else {
        await unblockUser(confirmUser._id);
        toast.success(`${confirmUser.firstName} ${confirmUser.lastName} has been unblocked.`);
      }
      setUsers(prev => prev.map(u => u._id === confirmUser._id ? { ...u, status: confirmAction === 'block' ? 'blocked' as const : 'active' as const } : u));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Action failed.');
    } finally {
      setActionPending(false);
      setConfirmUser(null);
      setConfirmAction(null);
    }
  };

  const filteredUsers = users.filter(u => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.workEmail.toLowerCase().includes(q)
    );
  });

  const formatDate = (d: string) => {
    if (!d) return '—';
    try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch { return d; }
  };

  const getInitials = (u: AdminUser) => `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B2147]" />
          <p className="text-[14px] font-semibold text-slate-500">Loading users…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200 px-6 md:px-10 h-[68px] flex items-center justify-between shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#0F172A] leading-tight tracking-tight flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#0B2147] shrink-0" />
            User Management
          </h1>
          <p className="text-[12.5px] text-slate-400 font-medium mt-0.5">
            Manage all registered users — {users.length} total
          </p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search users…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-[42px] border border-slate-200 rounded-xl pl-9 pr-4 text-[13px] font-medium placeholder-slate-400 outline-none focus:border-[#0B2147] focus:ring-2 focus:ring-[#0B2147]/10 bg-white transition-colors"
          />
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-6 md:px-10 py-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredUsers.length > 0 ? (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">User</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Email</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Role</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Registered</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map(user => (
                    <tr key={user._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-[#0B2147] flex items-center justify-center text-white text-[13px] font-bold shrink-0 overflow-hidden">
                            {user.profileImageUrl
                              ? <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
                              : <span>{getInitials(user)}</span>
                            }
                          </div>
                          <div>
                            <p className="text-[14px] font-semibold text-slate-800 leading-tight">
                              {user.firstName} {user.middleName ? `${user.middleName} ` : ''}{user.lastName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="text-[13.5px] font-medium text-slate-600">{user.workEmail}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold uppercase tracking-wide border ${
                          user.role === 'super-admin'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}>
                          {user.role === 'super-admin' ? 'Super Admin' : user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-bold uppercase tracking-wide border ${
                          user.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {user.status === 'active' ? <CheckCircle className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="text-[13.5px] font-semibold text-slate-600">{formatDate(user.createdAt)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {user.role !== 'super-admin' ? (
                          user.status === 'active' ? (
                            <button
                              onClick={() => { setConfirmUser(user); setConfirmAction('block'); }}
                              className="h-8 px-3 rounded-lg flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer text-[12px] font-bold"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Block
                            </button>
                          ) : (
                            <button
                              onClick={() => { setConfirmUser(user); setConfirmAction('unblock'); }}
                              className="h-8 px-3 rounded-lg flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition-colors cursor-pointer text-[12px] font-bold"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              Unblock
                            </button>
                          )
                        ) : (
                          <span className="text-[12px] font-semibold text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-20 flex flex-col items-center justify-center text-center px-6">
              <Users className="h-12 w-12 text-slate-300 mb-4" />
              <h3 className="text-[16px] font-bold text-slate-800">
                {searchQuery ? 'No users match your search' : 'No users registered yet'}
              </h3>
              <p className="text-[13.5px] text-slate-400 font-medium mt-1.5">
                {searchQuery ? 'Try a different search term.' : 'Users will appear here after registration.'}
              </p>
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {confirmUser && confirmAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { if (!actionPending) { setConfirmUser(null); setConfirmAction(null); } }}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-[380px] bg-white rounded-2xl shadow-xl border border-slate-100 p-6 flex flex-col items-center text-center gap-4 z-10"
            >
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                confirmAction === 'block' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
              }`}>
                {confirmAction === 'block' ? <Ban className="h-6 w-6" /> : <CheckCircle className="h-6 w-6" />}
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">
                  {confirmAction === 'block' ? 'Block User?' : 'Unblock User?'}
                </h3>
                <p className="text-[13px] text-slate-400 font-medium mt-1.5">
                  {confirmAction === 'block'
                    ? `Block ${confirmUser.firstName} ${confirmUser.lastName}? They will be logged out immediately and cannot log in until unblocked.`
                    : `Unblock ${confirmUser.firstName} ${confirmUser.lastName}? They will regain access to the system.`
                  }
                </p>
              </div>
              <div className="flex gap-3 w-full mt-1">
                <button
                  disabled={actionPending}
                  onClick={() => { setConfirmUser(null); setConfirmAction(null); }}
                  className="flex-1 h-[44px] rounded-full border border-slate-200 hover:bg-slate-50 text-[13.5px] font-semibold text-slate-600 cursor-pointer transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={actionPending}
                  onClick={handleConfirmAction}
                  className={`flex-1 h-[44px] rounded-full text-[13.5px] font-bold text-white cursor-pointer transition-all shadow-sm flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                    confirmAction === 'block'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {actionPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {confirmAction === 'block' ? 'Block' : 'Unblock'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;