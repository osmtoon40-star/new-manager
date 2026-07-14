import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, User, Mail, Phone, Calendar, MapPin,
  Bell, ChevronDown, LogOut, Plus, Search,
  X, Eye, Edit2, Trash2, Clock,
  FileText, Paperclip, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getTasks as apiGetTasks, createTask as apiCreateTask, updateTask as apiUpdateTask, deleteTask as apiDeleteTask } from '../../services/taskService';

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
  assignedBy: string;
  attachmentName?: string;
  attachmentSize?: string;
}

interface Notification {
  id: string;
  message: string;
  time: string;
  read: boolean;
}

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<any>(null);

  // Tasks State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dropdown States
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Modal States
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // Form Fields State
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formDueTime, setFormDueTime] = useState('');
  const [formPriority, setFormPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [formStatus, setFormStatus] = useState<'Pending' | 'In Progress' | 'Completed' | 'Cancelled'>('Pending');
  const [formAttachment, setFormAttachment] = useState<File | null>(null);

  // Validation Errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Refs
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Notifications — empty by default until real data is integrated
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Load employee profile
  useEffect(() => {
    console.log('[Dashboard] useEffect - loading employee');
    const data = localStorage.getItem('registered_employee');
    console.log('[Dashboard] localStorage registered_employee:', data);
    if (!data) {
      console.log('[Dashboard] No employee data, redirecting to register');
      toast.error('Please register or log in to access your dashboard.');
      navigate('/register');
      return;
    }
    let parsed = null;
    try {
      parsed = JSON.parse(data);
      console.log('[Dashboard] Parsed employee:', parsed);
      if (!parsed.profileImageUrl) {
        const preview = localStorage.getItem('registered_employee_profile_preview');
        if (preview) {
          parsed.profileImageUrl = preview;
          console.log('[Dashboard] Applied profile preview to employee');
        }
      }
      setEmployee(parsed);
    } catch (e) {
      console.error('[Dashboard] Failed to parse employee:', e);
      toast.error('Failed to load employee record.');
      navigate('/register');
      return;
    }

    // Load tasks from backend
    console.log('[Dashboard] Calling refetchTasks');
    if (parsed && !parsed.isVerified) {
      parsed.isVerified = true; // Temporary fix to bypass verification check
    }
    if (parsed) {
      refetchTasks();
    }
  }, [navigate]);

  // Outside click handler
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Escape key handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTaskModalOpen(false);
        setProfileModalOpen(false);
        setDeleteConfirmOpen(false);
        setLogoutConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

    const refetchTasks = async () => {
    if (!employee) return;
    try {
      console.log('[Dashboard] Fetching tasks...');
      const resp = await apiGetTasks();
      console.log('[Dashboard] Tasks response:', resp);
      const backendTasks = resp.data.tasks || [];
      const empName = `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Self';
      const mapped = backendTasks.map((t: any) => ({
        id: t._id,
        title: t.title,
        description: t.description || '',
        dueDate: t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : '',
        dueTime: t.dueTime || '12:00',
        priority: t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Medium',
        status: t.status === 'in-progress' ? 'In Progress' : t.status === 'done' ? 'Completed' : 'Pending',
        assignedBy: empName,
        attachmentName: t.attachmentUrl ? 'attachment' : undefined,
      }));
      setTasks(mapped);
    } catch (error: any) {
      console.error('[Dashboard] Failed to fetch tasks:', error);
      if (error?.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        localStorage.removeItem('registered_employee');
        localStorage.removeItem('auth_token');
        navigate('/login');
      }
      setTasks([]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('registered_employee');
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  const openTaskModal = (mode: 'create' | 'edit' | 'view', task?: Task) => {
    setModalMode(mode);
    setFormErrors({});
    if (mode === 'create') {
      setFormTitle('');
      setFormDesc('');
      setFormDueDate(new Date().toISOString().split('T')[0]);
      setFormDueTime('12:00');
      setFormPriority('Medium');
      setFormStatus('Pending');
      setFormAttachment(null);
      setSelectedTask(null);
    } else if (task) {
      setSelectedTask(task);
      setFormTitle(task.title);
      setFormDesc(task.description);
      setFormDueDate(task.dueDate);
      setFormDueTime(task.dueTime);
      setFormPriority(task.priority);
      setFormStatus(task.status);
      setFormAttachment(null);
    }
    setTaskModalOpen(true);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (formTitle.trim().length < 3) errors.title = 'Title must be at least 3 characters.';
    else if (formTitle.length > 80) errors.title = 'Title cannot exceed 80 characters.';
    if (!formDesc.trim()) errors.description = 'Description is required.';
    else if (formDesc.length > 300) errors.description = 'Description cannot exceed 300 characters.';
    if (!formDueDate) {
      errors.dueDate = 'Due Date is required.';
    } else {
      const sel = new Date(formDueDate + 'T00:00:00');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (sel < today) errors.dueDate = 'Due Date cannot be in the past.';
    }
    if (!formDueTime) errors.dueTime = 'Due Time is required.';
    if (formAttachment) {
      const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg'];
      if (!allowed.includes(formAttachment.type)) errors.attachment = 'Accepted formats: PDF, DOC, DOCX, PNG, JPG.';
      if (formAttachment.size > 5 * 1024 * 1024) errors.attachment = 'Maximum file size is 5MB.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateOrUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const priorityMap: Record<string, string> = { High: 'high', Medium: 'medium', Low: 'low' };
    const statusMap: Record<string, string> = { Pending: 'todo', 'In Progress': 'in-progress', Completed: 'done', Cancelled: 'done' };

    if (modalMode === 'create') {
      try {
        const payload = {
          title: formTitle.trim(),
          description: formDesc.trim(),
          dueDate: formDueDate,
          dueTime: formDueTime,
          priority: priorityMap[formPriority] || 'medium',
          status: statusMap[formStatus] || 'todo',
          attachment: formAttachment || undefined,
        };
        await apiCreateTask(payload);
        toast.success('Task created successfully!');
        setTaskModalOpen(false);
        await refetchTasks();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Failed to create task.');
      }
    } else if (modalMode === 'edit' && selectedTask) {
      try {
        const payload: any = {
          title: formTitle.trim(),
          description: formDesc.trim(),
          dueDate: formDueDate,
          dueTime: formDueTime,
          priority: priorityMap[formPriority] || 'medium',
          status: statusMap[formStatus] || 'todo',
        };
        if (formAttachment) payload.attachment = formAttachment;
        await apiUpdateTask(selectedTask.id, payload);
        toast.success('Task updated successfully!');
        setTaskModalOpen(false);
        await refetchTasks();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Failed to update task.');
      }
    }
  };

  const handleDeleteTaskClick = (id: string) => {
    setTaskToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (taskToDelete) {
      try {
        await apiDeleteTask(taskToDelete);
        toast.success('Task deleted.');
        setDeleteConfirmOpen(false);
        setTaskToDelete(null);
        await refetchTasks();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Failed to delete task.');
        setDeleteConfirmOpen(false);
      }
    }
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All notifications marked as read.');
  };

  // Counters
  const countPending = tasks.filter(t => t.status === 'Pending').length;
  const countInProgress = tasks.filter(t => t.status === 'In Progress').length;
  const countCompleted = tasks.filter(t => t.status === 'Completed').length;
  const countCancelled = tasks.filter(t => t.status === 'Cancelled').length;

  const filteredTasks = tasks.filter(task => {
    const matchStatus = filterStatus === 'All' || task.status === filterStatus;
    const matchPriority = filterPriority === 'All' || task.priority === filterPriority;
    const matchSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchPriority && matchSearch;
  });

  const getPriorityClass = (p: string) => {
    switch (p) {
      case 'High': return 'bg-red-50 text-red-700 border-red-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Low': return 'bg-slate-50 text-slate-600 border-slate-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getStatusClass = (s: string) => {
    switch (s) {
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelled': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const formatDate = (d: string) => {
    if (!d) return 'N/A';
    try { return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch { return d; }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // ── INPUT STYLE TOKENS ──
  const inputBase = 'h-[44px] w-full border rounded-xl px-4 text-[13.5px] font-medium text-slate-800 outline-none focus:ring-2 focus:ring-[#0B2147]/10 placeholder-slate-400 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors';
  const inputDefault = `${inputBase} border-slate-200 focus:border-[#0B2147]`;
  const inputError = `${inputBase} border-rose-400 focus:border-rose-500 focus:ring-rose-50`;

  if (!employee) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B2147]" />
          <p className="text-[14px] font-semibold text-slate-500">Loading your workspace…</p>
        </div>
      </div>
    );
  }

  const avatarInitials = `${employee.firstName?.[0] ?? ''}${employee.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">

      {/* ══════════════════════════════════════════════
          STICKY PAGE HEADER
      ══════════════════════════════════════════════ */}
      <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200 px-6 md:px-10 h-[68px] flex items-center justify-between shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
          {/* Left: Page title */}
          <div>
            <h1 className="text-[22px] font-extrabold text-[#0F172A] leading-tight tracking-tight flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-[#0B2147] shrink-0" />
              Task Manager Dashboard
            </h1>
            <p className="text-[12.5px] text-slate-400 font-medium mt-0.5">
              Manage and monitor employee tasks efficiently.
            </p>
          </div>

        {/* Right: Notifications + Profile — ONE unified cluster */}
        <div className="flex items-center gap-3">

          {/* ── Bell ── */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => setNotificationsOpen(v => !v)}
              className="relative p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-[18px] w-[18px] bg-rose-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-[320px] bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                    <span className="text-[12px] font-bold text-slate-700 uppercase tracking-wide">Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-[11.5px] font-semibold text-[#026ec7] hover:underline cursor-pointer">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length > 0 ? notifications.map(n => (
                      <div key={n.id} className={`px-4 py-3 flex gap-2.5 hover:bg-slate-50 transition-colors ${!n.read ? 'bg-blue-50/20' : ''}`}>
                        <div className={`h-2 w-2 rounded-full shrink-0 mt-1.5 ${!n.read ? 'bg-[#026ec7]' : 'bg-transparent'}`} />
                        <div className="flex flex-col gap-0.5">
                          <p className="text-[13px] font-medium text-slate-700 leading-snug">{n.message}</p>
                          <span className="text-[11px] text-slate-400">{n.time}</span>
                        </div>
                      </div>
                    )) : (
                      <div className="px-4 py-10 text-center">
                        <Bell className="h-6 w-6 text-slate-300 mx-auto mb-2" />
                        <p className="text-[13px] text-slate-400 font-medium">No notifications yet.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Divider ── */}
          <div className="h-7 w-px bg-slate-200" />

          {/* ── Profile ── */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(v => !v)}
              className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="h-9 w-9 rounded-lg bg-[#0B2147] flex items-center justify-center text-white text-[13px] font-bold shrink-0 overflow-hidden">
                {employee.profileImageUrl
                  ? <img src={employee.profileImageUrl} alt="avatar" className="w-full h-full object-cover" />
                  : <span>{avatarInitials}</span>
                }
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                  {employee.firstName} {employee.lastName}
                </span>
                <span className="text-[10.5px] font-semibold text-slate-400 uppercase tracking-widest">Employee</span>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 shrink-0 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 py-1.5 overflow-hidden"
                >
                  <button
                    onClick={() => { setProfileModalOpen(true); setProfileOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={() => { setLogoutConfirmOpen(true); setProfileOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[13px] font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 text-rose-500" />
                    Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════
          PAGE BODY
      ══════════════════════════════════════════════ */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-6 md:px-10 py-8 flex flex-col gap-8">

        {/* ── SUMMARY CARDS ── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Pending',     count: countPending,    sub: 'Awaiting execution',   accent: 'border-amber-400',   iconBg: 'bg-amber-50',   iconColor: 'text-amber-500',   status: 'Pending' },
            { label: 'In Progress', count: countInProgress, sub: 'Currently active',     accent: 'border-blue-400',    iconBg: 'bg-blue-50',    iconColor: 'text-blue-500',    status: 'In Progress' },
            { label: 'Completed',   count: countCompleted,  sub: 'Successfully finished', accent: 'border-emerald-400', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500', status: 'Completed' },
            { label: 'Cancelled',   count: countCancelled,  sub: 'Archived / Revoked',   accent: 'border-rose-400',    iconBg: 'bg-rose-50',    iconColor: 'text-rose-500',    status: 'Cancelled' },
          ].map(card => (
            <div
              key={card.status}
              onClick={() => setFilterStatus(filterStatus === card.status ? 'All' : card.status)}
              className={`bg-white rounded-2xl border border-slate-200 border-t-[3px] ${card.accent} p-5 shadow-sm hover:shadow-md cursor-pointer transition-all duration-200 hover:-translate-y-0.5 flex flex-col gap-4 ${
                filterStatus === card.status ? 'ring-2 ring-[#0B2147]/15' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <span className="text-[12px] font-bold text-slate-500 uppercase tracking-widest">{card.label}</span>
                <span className={`h-8 w-8 rounded-xl flex items-center justify-center ${card.iconBg} ${card.iconColor} shrink-0`}>
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <div>
                <span className="text-[36px] font-extrabold text-[#0F172A] leading-none tracking-tight">{card.count}</span>
                <p className="text-[12px] text-slate-400 font-semibold mt-1.5">{card.sub}</p>
              </div>
            </div>
          ))}
        </section>

        {/* ── FILTER + SEARCH + ADD ── */}
        <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Pending', 'In Progress', 'Completed', 'Cancelled'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-150 cursor-pointer ${
                  filterStatus === s
                    ? 'bg-[#0B2147] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Priority Filter */}
            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="h-[42px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-[13px] font-semibold text-slate-600 outline-none focus:border-[#0B2147] focus:ring-2 focus:ring-[#0B2147]/10 cursor-pointer transition-colors"
            >
              <option value="All">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {/* Search */}
            <div className="relative w-full md:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search tasks…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-[42px] border border-slate-200 rounded-xl pl-9 pr-4 text-[13px] font-medium placeholder-slate-400 outline-none focus:border-[#0B2147] focus:ring-2 focus:ring-[#0B2147]/10 bg-slate-50 transition-colors"
              />
            </div>

            {/* Add Task */}
            <button
              onClick={() => openTaskModal('create')}
              className="h-[42px] px-5 flex items-center gap-2 rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 text-[13.5px] font-semibold text-white shadow-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        </section>

        {/* ── TASK TABLE ── */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {filteredTasks.length > 0 ? (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Task</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Due Date</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest">Assigned By</th>
                    <th className="px-6 py-4 text-[11.5px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map(task => (
                    <tr
                      key={task.id}
                      className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                      onClick={() => openTaskModal('view', task)}
                    >
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-[14px] font-semibold text-slate-800 group-hover:text-[#0B2147] transition-colors leading-tight">
                          {task.title}
                        </p>
                        <p className="text-[12px] text-slate-400 mt-0.5 line-clamp-1">{task.description}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold uppercase tracking-wide border ${getPriorityClass(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-bold uppercase tracking-wide border ${getStatusClass(task.status)}`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13.5px] font-semibold text-slate-600">{formatDate(task.dueDate)}</td>
                      <td className="px-6 py-4 text-[13.5px] font-semibold text-slate-600">{task.assignedBy}</td>
                      <td className="px-6 py-4 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openTaskModal('view', task)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition-colors cursor-pointer"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openTaskModal('edit', task)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteTaskClick(task.id)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            /* Empty State */
            <div className="py-20 flex flex-col items-center justify-center text-center px-6">
              <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
                <FileText className="h-7 w-7 text-slate-400" />
              </div>
              <h3 className="text-[16px] font-bold text-slate-800">
                {searchQuery || filterStatus !== 'All' ? 'No matching tasks found' : 'No tasks yet'}
              </h3>
              <p className="text-[13.5px] text-slate-400 font-medium mt-1.5 mb-7 max-w-xs">
                {searchQuery || filterStatus !== 'All'
                  ? 'Try adjusting your search or filters.'
                  : 'Create your first task to get started tracking work.'}
              </p>
              {!searchQuery && filterStatus === 'All' && (
                <button
                  onClick={() => openTaskModal('create')}
                  className="h-[44px] px-6 flex items-center gap-2 rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 text-[13.5px] font-semibold text-white shadow-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                >
                  <Plus className="h-4 w-4" />
                  Create Task
                </button>
              )}
            </div>
          )}
        </section>
      </main>

      {/* ══════════════════════════════════════════════
          TASK CREATE / EDIT / VIEW MODAL
      ══════════════════════════════════════════════ */}
      <AnimatePresence>
        {taskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setTaskModalOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-[520px] bg-white rounded-[22px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col z-10"
            >
              <div className="h-[3px] w-full bg-gradient-to-r from-[#0B2147] to-[#026ec7]" />

              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="text-[15px] font-bold text-[#0F172A] tracking-tight">
                  {modalMode === 'view' ? 'Task Details' : modalMode === 'edit' ? 'Edit Task' : 'Create New Task'}
                </h2>
                <button onClick={() => setTaskModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleCreateOrUpdateTask} className="flex-1 overflow-y-auto max-h-[75vh] p-6 flex flex-col gap-4">

                {/* Title */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="task-title" className="text-[13px] font-semibold text-slate-700">
                    Task Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="task-title" type="text"
                    disabled={modalMode === 'view'}
                    placeholder="Provide a descriptive task title"
                    value={formTitle}
                    onChange={e => { if (e.target.value.length <= 80) setFormTitle(e.target.value); }}
                    className={formErrors.title ? inputError : inputDefault}
                  />
                  <div className="flex justify-between text-[11.5px] text-slate-400 mt-0.5">
                    <span>{formErrors.title ? <span className="text-rose-500">{formErrors.title}</span> : 'Minimum 3 characters'}</span>
                    <span>{formTitle.length}/80</span>
                  </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="task-desc" className="text-[13px] font-semibold text-slate-700">
                    Description <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="task-desc" rows={3}
                    disabled={modalMode === 'view'}
                    placeholder="Detailed explanation of task deliverables…"
                    value={formDesc}
                    onChange={e => { if (e.target.value.length <= 300) setFormDesc(e.target.value); }}
                    className={`${formErrors.description ? inputError : inputDefault} h-auto py-3 resize-none`}
                  />
                  <div className="flex justify-between text-[11.5px] text-slate-400 mt-0.5">
                    <span>{formErrors.description ? <span className="text-rose-500">{formErrors.description}</span> : 'Max 300 characters'}</span>
                    <span>{formDesc.length}/300</span>
                  </div>
                </div>

                {/* Date + Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="task-date" className="text-[13px] font-semibold text-slate-700">
                      Due Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="task-date" type="date"
                      disabled={modalMode === 'view'}
                      value={formDueDate}
                      onChange={e => setFormDueDate(e.target.value)}
                      className={formErrors.dueDate ? inputError : inputDefault}
                    />
                    {formErrors.dueDate && <span className="text-[11.5px] text-rose-500">{formErrors.dueDate}</span>}
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="task-time" className="text-[13px] font-semibold text-slate-700">
                      Due Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="task-time" type="time"
                      disabled={modalMode === 'view'}
                      value={formDueTime}
                      onChange={e => setFormDueTime(e.target.value)}
                      className={formErrors.dueTime ? inputError : inputDefault}
                    />
                    {formErrors.dueTime && <span className="text-[11.5px] text-rose-500">{formErrors.dueTime}</span>}
                  </div>
                </div>

                {/* Priority + Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="task-priority" className="text-[13px] font-semibold text-slate-700">Priority</label>
                    <select
                      id="task-priority"
                      disabled={modalMode === 'view'}
                      value={formPriority}
                      onChange={e => setFormPriority(e.target.value as any)}
                      className={`${inputDefault} bg-white`}
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="task-status" className="text-[13px] font-semibold text-slate-700">Status</label>
                    <select
                      id="task-status"
                      disabled={modalMode === 'view'}
                      value={formStatus}
                      onChange={e => setFormStatus(e.target.value as any)}
                      className={`${inputDefault} bg-white`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* Attachment */}
                <div className="flex flex-col gap-1">
                  <label className="text-[13px] font-semibold text-slate-700">Attachment</label>
                  {modalMode !== 'view' ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="h-[42px] px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 flex items-center gap-2 cursor-pointer transition-colors text-[13px] font-semibold text-slate-700 shrink-0"
                      >
                        <Paperclip className="h-4 w-4 text-slate-500" />
                        Choose File
                      </button>
                      <input
                        ref={fileInputRef} type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        onChange={e => setFormAttachment(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <span className="text-[12.5px] text-slate-500 font-medium truncate">
                        {formAttachment ? formAttachment.name : selectedTask?.attachmentName || 'No file chosen'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <Paperclip className="h-4 w-4 text-slate-400 shrink-0" />
                      <span className="text-[13px] text-slate-600 font-semibold truncate flex-1">
                        {selectedTask?.attachmentName || 'No attachment'}
                      </span>
                      {selectedTask?.attachmentSize && (
                        <span className="text-[11px] text-slate-400 font-bold shrink-0">{selectedTask.attachmentSize}</span>
                      )}
                    </div>
                  )}
                  {formErrors.attachment && <span className="text-[11.5px] text-rose-500">{formErrors.attachment}</span>}
                </div>

                {/* Assigned By (view only) */}
                {modalMode === 'view' && selectedTask && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center">
                    <span className="text-[12.5px] text-slate-400 font-medium">Assigned By</span>
                    <span className="text-[13px] font-bold text-slate-800">{selectedTask.assignedBy}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-2">
                  <button
                    type="button"
                    onClick={() => setTaskModalOpen(false)}
                    className="h-[44px] px-5 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors text-[13.5px] font-semibold text-slate-600 cursor-pointer"
                  >
                    {modalMode === 'view' ? 'Close' : 'Cancel'}
                  </button>
                  {modalMode !== 'view' && (
                    <button
                      type="submit"
                      className="h-[44px] px-6 rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 text-[13.5px] font-semibold text-white shadow-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                    >
                      {modalMode === 'edit' ? 'Save Changes' : 'Create Task'}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════
          PROFILE MODAL
      ══════════════════════════════════════════════ */}
      <AnimatePresence>
        {profileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setProfileModalOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-[500px] bg-white rounded-[22px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col z-10"
            >
              <div className="h-[3px] w-full bg-gradient-to-r from-[#0B2147] to-[#026ec7]" />
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h2 className="text-[15px] font-bold text-[#0F172A] flex items-center gap-2">
                  <User className="h-4.5 w-4.5 text-[#026ec7]" />
                  Employee Profile
                </h2>
                <button onClick={() => setProfileModalOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh] flex flex-col items-center gap-6">
                {/* Avatar */}
                <div className="flex flex-col items-center gap-3">
                  <div className="h-20 w-20 rounded-2xl bg-[#0B2147] flex items-center justify-center text-white text-[28px] font-extrabold overflow-hidden shadow-lg">
                    {employee.profileImageUrl
                      ? <img src={employee.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                      : <span>{avatarInitials}</span>
                    }
                  </div>
                  <div className="text-center">
                    <h3 className="text-[17px] font-bold text-[#0F172A]">
                      {employee.firstName} {employee.middleName ? `${employee.middleName} ` : ''}{employee.lastName}
                    </h3>
                    <span className="inline-flex items-center mt-1.5 px-3 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="w-full flex flex-col gap-3 text-[13px]">
                  {[
                    { icon: <User className="h-4 w-4" />, label: 'Employee ID', value: employee.employeeId || '—' },
                    { icon: <Mail className="h-4 w-4" />, label: 'Work Email', value: employee.workEmail },
                    { icon: <Phone className="h-4 w-4" />, label: 'Phone', value: employee.phoneNumber },
                    { icon: <Calendar className="h-4 w-4" />, label: 'Date of Birth', value: employee.dateOfBirth ? new Date(employee.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
                    { icon: <User className="h-4 w-4" />, label: 'Gender', value: employee.gender },
                    { icon: <MapPin className="h-4 w-4" />, label: 'Address', value: `${employee.address}, ${employee.state}, ${employee.country}` },
                  ].map(({ icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3 py-2.5 border-b border-slate-100 last:border-0">
                      <span className="text-slate-400 mt-0.5 shrink-0">{icon}</span>
                      <span className="text-slate-400 font-medium w-28 shrink-0">{label}</span>
                      <span className="text-slate-800 font-semibold flex-1 text-right">{value}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setProfileModalOpen(false)}
                  className="w-full h-[44px] rounded-full border border-slate-200 hover:bg-slate-50 transition-colors text-[13.5px] font-semibold text-slate-600 cursor-pointer mt-1"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════
          DELETE CONFIRM
      ══════════════════════════════════════════════ */}
      <AnimatePresence>
        {deleteConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-[360px] bg-white rounded-2xl shadow-xl border border-slate-100 p-6 flex flex-col items-center text-center gap-4 z-10"
            >
              <div className="h-12 w-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
                <Trash2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Delete Task?</h3>
                <p className="text-[13px] text-slate-400 font-medium mt-1.5">
                  This action is permanent and cannot be undone.
                </p>
              </div>
              <div className="flex gap-3 w-full mt-1">
                <button onClick={() => setDeleteConfirmOpen(false)} className="flex-1 h-[44px] rounded-full border border-slate-200 hover:bg-slate-50 text-[13.5px] font-semibold text-slate-600 cursor-pointer transition-colors">
                  Cancel
                </button>
                <button onClick={confirmDeleteTask} className="flex-1 h-[44px] rounded-full bg-rose-600 hover:bg-rose-700 text-[13.5px] font-bold text-white cursor-pointer transition-colors shadow-sm">
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════
          LOGOUT CONFIRM
      ══════════════════════════════════════════════ */}
      <AnimatePresence>
        {logoutConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setLogoutConfirmOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-[360px] bg-white rounded-2xl shadow-xl border border-slate-100 p-6 flex flex-col items-center text-center gap-4 z-10"
            >
              <div className="h-12 w-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600">
                <LogOut className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Sign Out?</h3>
                <p className="text-[13px] text-slate-400 font-medium mt-1.5">
                  You'll be redirected to the login page.
                </p>
              </div>
              <div className="flex gap-3 w-full mt-1">
                <button onClick={() => setLogoutConfirmOpen(false)} className="flex-1 h-[44px] rounded-full border border-slate-200 hover:bg-slate-50 text-[13.5px] font-semibold text-slate-600 cursor-pointer transition-colors">
                  Stay
                </button>
                <button onClick={handleLogout} className="flex-1 h-[44px] rounded-full bg-[#0B2147] hover:bg-[#0B2147]/90 text-[13.5px] font-bold text-white cursor-pointer transition-all hover:-translate-y-0.5 shadow-sm">
                  Sign Out
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Dashboard;
