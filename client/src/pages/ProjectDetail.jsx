import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_STYLES = {
    'Backlog': 'bg-surface-container text-on-surface-variant',
    'In Progress': 'bg-blue-50 text-blue-700',
    'Completed': 'bg-green-50 text-green-700',
};

const PRIORITY_STYLES = {
    'High': 'bg-red-50 text-red-600',
    'Medium': 'bg-amber-50 text-amber-600',
    'Low': 'bg-green-50 text-green-600',
};

const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

function TaskModal({ task, projectId, users, onClose, onSave }) {
    const [form, setForm] = useState({
        title: task?.title || '',
        description: task?.description || '',
        status: task?.status || 'Backlog',
        priority: task?.priority || 'Medium',
        dueDate: task?.dueDate ? task.dueDate.split('T')[0] : '',
        assignedTo: task?.assignedTo?._id || '',
        projectId: projectId,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return setError('Title is required');
        setLoading(true);
        try {
            if (task) {
                const { data } = await API.put(`/tasks/${task._id}`, form);
                onSave(data.data, 'edit');
                toast.success('Task updated');
            } else {
                const { data } = await API.post('/tasks', form);
                onSave(data.data, 'create');
                toast.success('Task created');
            }
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}>
                <h2 className="font-heading text-xl font-bold text-on-surface dark:text-white mb-5">
                    {task ? 'Edit Task' : 'Create New Task'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Title *</label>
                        <input value={form.title}
                            onChange={e => { setForm({ ...form, title: e.target.value }); setError(''); }}
                            placeholder="Task title"
                            className="w-full px-4 py-3 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </div>

                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Description</label>
                        <textarea value={form.description}
                            onChange={e => setForm({ ...form, description: e.target.value })}
                            placeholder="Task details..." rows={2}
                            className="w-full px-4 py-3 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Status</label>
                            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary">
                                {['Backlog', 'In Progress', 'Completed'].map(s => <option key={s} className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Priority</label>
                            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary">
                                {['Low', 'Medium', 'High'].map(p => <option key={p} className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">{p}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Due Date</label>
                            <input type="date" value={form.dueDate}
                                onChange={e => setForm({ ...form, dueDate: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary" />
                        </div>
                        <div>
                            <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Assign To</label>
                            <select value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}
                                className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary">
                                <option value="" className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">Unassigned</option>
                                {users.map(u => <option key={u._id} value={u._id} className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">{u.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 border border-outline-variant dark:border-white/10 rounded-lg text-sm text-on-surface-variant dark:text-white/60 hover:bg-surface-container dark:hover:bg-white/5 transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-dark transition disabled:opacity-50">
                            {loading ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}

export default function ProjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [modal, setModal] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null); // null | task_id

    useEffect(() => {
        Promise.all([
            API.get(`/projects`),
            API.get(`/tasks?projectId=${id}&limit=1000`),
            API.get('/auth/users'),
        ]).then(([pRes, tRes, uRes]) => {
            const proj = pRes.data.data.find(p => p._id === id);
            setProject(proj);
            setTasks(tRes.data.data);
            setUsers(uRes.data.data);
        }).catch(console.error)
            .finally(() => setLoading(false));
    }, [id]);

    const fetchTasks = async () => {
        const params = new URLSearchParams({ projectId: id, limit: 1000 });
        if (search) params.append('search', search);
        if (statusFilter) params.append('status', statusFilter);
        if (priorityFilter) params.append('priority', priorityFilter);
        const res = await API.get(`/tasks?${params}`);
        setTasks(res.data.data);
    };

    useEffect(() => {
        const timer = setTimeout(fetchTasks, 300);
        return () => clearTimeout(timer);
    }, [search, statusFilter, priorityFilter]);

    const handleSave = (task, type) => {
        if (type === 'create') setTasks(prev => [task, ...prev]);
        else setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await API.delete(`/tasks/${deleteTarget}`);
            setTasks(prev => prev.filter(t => t._id !== deleteTarget));
            toast.success('Task deleted');
        } catch {
            toast.error('Failed to delete');
        } finally {
            setDeleteTarget(null);
        }
    };
    const handleMarkDone = async (taskId) => {
        try {
            const { data } = await API.put(`/tasks/${taskId}`, { status: 'Completed' });
            setTasks(prev => prev.map(t => t._id === taskId ? data.data : t));
            toast.success('Task marked as completed!');
        } catch {
            toast.error('Failed to update task');
        }
    };

    const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    const completed = tasks.filter(t => t.status === 'Completed').length;
    const completionRate = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full" />
        </div>
    );

    return (
        <div className="max-w-[1440px]">
            <AnimatePresence>
                {modal !== null && (
                    <TaskModal
                        task={modal === 'create' ? null : modal}
                        projectId={id}
                        users={users}
                        onClose={() => setModal(null)}
                        onSave={handleSave}
                    />
                )}
                {deleteTarget !== null && (
                    <ConfirmModal
                        isOpen={deleteTarget !== null}
                        title="Delete Task"
                        message="Are you sure you want to delete this task? This action cannot be undone."
                        onConfirm={confirmDelete}
                        onCancel={() => setDeleteTarget(null)}
                    />
                )}
            </AnimatePresence>

            {/* Breadcrumb */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-sm text-on-surface-variant dark:text-white/50 mb-4">
                <button onClick={() => navigate('/projects')} className="hover:text-primary transition">Projects</button>
                <span>›</span>
                <span className="text-on-surface dark:text-white font-medium">{project?.name}</span>
            </motion.div>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between mb-8">
                <div className="flex-1 max-w-2xl">
                    <h1 className="font-heading text-3xl font-bold text-on-surface dark:text-white">{project?.name}</h1>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mt-2">{project?.description || 'No description provided.'}</p>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setModal('create')}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md hover:bg-primary-dark transition ml-4">
                    + Create New Task
                </motion.button>
            </motion.div>

            <div className="flex gap-5">
                {/* Left sidebar — filters + health */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    className="w-72 flex-shrink-0 space-y-4">
                    {/* Filters */}
                    <div className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-5">
                        <h3 className="font-heading font-semibold text-on-surface dark:text-white mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                            </svg>
                            Filters
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-on-surface-variant dark:text-white/50 mb-2">Search Tasks</label>
                                <div className="flex items-center gap-2 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg px-3 py-2">
                                    <svg className="w-4 h-4 text-outline" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <input value={search} onChange={e => setSearch(e.target.value)}
                                        placeholder="Filter by title..."
                                        className="bg-transparent text-sm text-on-surface dark:text-white focus:outline-none flex-1" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-on-surface-variant dark:text-white/50 mb-2">Status</label>
                                <div className="space-y-2">
                                    {['', 'Backlog', 'In Progress', 'Completed'].map(s => (
                                        <label key={s} className="flex items-center gap-2 cursor-pointer">
                                            <input type="radio" name="status" checked={statusFilter === s}
                                                onChange={() => setStatusFilter(s)}
                                                className="accent-primary" />
                                            <span className="text-sm text-on-surface-variant dark:text-white/60">{s || 'All Statuses'}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-on-surface-variant dark:text-white/50 mb-2">Priority</label>
                                <div className="flex flex-wrap gap-2">
                                    {['High', 'Medium', 'Low'].map(p => (
                                        <button key={p} onClick={() => setPriorityFilter(priorityFilter === p ? '' : p)}
                                            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${priorityFilter === p
                                                ? 'border-primary bg-primary/10 text-primary'
                                                : 'border-outline-variant dark:border-white/10 text-on-surface-variant dark:text-white/60 hover:border-primary/50'
                                                }`}>
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Project Health */}
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        className="bg-gradient-to-br from-primary to-primary-container rounded-2xl p-5 text-white shadow-md">
                        <h3 className="font-heading font-semibold mb-3">Project Health</h3>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-white/80">Completion Rate</span>
                            <span className="font-heading font-bold text-2xl">{completionRate}%</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2 mb-4">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }}
                                transition={{ duration: 1, delay: 0.5 }}
                                className="bg-white rounded-full h-2" />
                        </div>
                        <div className="text-sm text-white/80">
                            {completed} of {tasks.length} tasks finished
                        </div>
                    </motion.div>
                </motion.div>

                {/* Task list */}
                <div className="flex-1">
                    {tasks.length === 0 ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-16 text-center">
                            <svg className="w-12 h-12 text-primary/40 dark:text-primary/20 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                            </svg>
                            <h3 className="font-heading text-lg font-semibold text-on-surface dark:text-white mb-2">No tasks yet</h3>
                            <p className="text-on-surface-variant dark:text-white/50 text-sm mb-5">Create your first task to get started.</p>
                            <button onClick={() => setModal('create')}
                                className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-dark transition">
                                + Create Task
                            </button>
                        </motion.div>
                    ) : (
                        <>
                            {/* Table header */}
                            <div className="bg-white dark:bg-[#2a2a30] rounded-t-2xl border-b border-outline-variant dark:border-white/10 px-5 py-3 grid grid-cols-12 gap-4">
                                <span className="col-span-5 text-xs font-semibold text-on-surface-variant dark:text-white/50 uppercase tracking-wide">Task Details</span>
                                <span className="col-span-2 text-xs font-semibold text-on-surface-variant dark:text-white/50 uppercase tracking-wide">Status</span>
                                <span className="col-span-2 text-xs font-semibold text-on-surface-variant dark:text-white/50 uppercase tracking-wide">Priority</span>
                                <span className="col-span-2 text-xs font-semibold text-on-surface-variant dark:text-white/50 uppercase tracking-wide">Assigned</span>
                                <span className="col-span-1 text-xs font-semibold text-on-surface-variant dark:text-white/50 uppercase tracking-wide">Actions</span>
                            </div>

                            <motion.div variants={container} initial="hidden" animate="show" className="bg-white dark:bg-[#2a2a30] rounded-b-2xl shadow-card overflow-hidden">
                                {tasks.map((task, i) => (
                                    <motion.div key={task._id} variants={fadeUp}
                                        className={`grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-surface-low dark:hover:bg-white/5 transition-colors group ${i !== tasks.length - 1 ? 'border-b border-outline-variant/50 dark:border-white/5' : ''
                                            }`}>
                                        {/* Task details */}
                                        <div className="col-span-5">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${task.status === 'Completed' ? 'bg-green-50 dark:bg-green-950/20' : 'bg-surface-container dark:bg-white/5'
                                                    }`}>
                                                    {task.status === 'Completed' ? (
                                                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-5 h-5 text-outline dark:text-white/30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                            <circle cx="12" cy="12" r="10" />
                                                        </svg>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-medium text-on-surface dark:text-white ${task.status === 'Completed' ? 'line-through text-on-surface-variant dark:text-white/40' : ''}`}>
                                                        {task.title}
                                                    </p>
                                                    {task.dueDate && (
                                                        <p className="text-xs text-on-surface-variant dark:text-white/40 mt-0.5 flex items-center gap-1">
                                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                            </svg>
                                                            Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status */}
                                        <div className="col-span-2">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[task.status]} ${task.status === 'Completed' ? 'dark:bg-green-950/30 dark:text-green-300' : task.status === 'In Progress' ? 'dark:bg-blue-950/30 dark:text-blue-300' : 'dark:bg-white/5 dark:text-white/60'}`}>
                                                {task.status}
                                            </span>
                                        </div>

                                        {/* Priority */}
                                        <div className="col-span-2">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PRIORITY_STYLES[task.priority]} ${task.priority === 'High' ? 'dark:bg-red-950/30 dark:text-red-300' : task.priority === 'Medium' ? 'dark:bg-amber-950/30 dark:text-amber-300' : 'dark:bg-green-950/30 dark:text-green-300'}`}>
                                                {task.priority}
                                            </span>
                                        </div>

                                        {/* Assigned */}
                                        <div className="col-span-2">
                                            {task.assignedTo ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold">
                                                        {initials(task.assignedTo.name)}
                                                    </div>
                                                    <span className="text-xs text-on-surface-variant dark:text-white/60 truncate">{task.assignedTo.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-outline dark:text-white/30">Unassigned</span>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="col-span-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {task.status !== 'Completed' && (
                                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                    onClick={() => handleMarkDone(task._id)}
                                                    title="Mark as Done"
                                                    className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-green-50 dark:hover:bg-green-950/20 text-sm text-on-surface dark:text-white">
                                                    ✓
                                                </motion.button>
                                            )}
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => setModal(task)}
                                                title="Edit Task"
                                                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-container dark:hover:bg-white/10 text-sm text-on-surface dark:text-white">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </motion.button>
                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => setDeleteTarget(task._id)}
                                                title="Delete Task"
                                                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-sm text-on-surface dark:text-red-400">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}