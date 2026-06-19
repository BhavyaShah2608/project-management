import { useState, useEffect } from 'react';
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

function TaskModal({ task, projects, users, onClose, onSave }) {
    const [form, setForm] = useState({
        title: task?.title || '',
        description: task?.description || '',
        status: task?.status || 'Backlog',
        priority: task?.priority || 'Medium',
        dueDate: task?.dueDate ? task.dueDate.split('T')[0] : '',
        assignedTo: task?.assignedTo?._id || '',
        projectId: task?.projectId?._id || '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return setError('Title is required');
        if (!form.projectId) return setError('Project is required');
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
                        <input value={form.title} onChange={e => { setForm({ ...form, title: e.target.value }); setError(''); }}
                            placeholder="Task title"
                            className="w-full px-4 py-3 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                    </div>

                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Description</label>
                        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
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
                            <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })}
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

                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Project *</label>
                        <select value={form.projectId} onChange={e => { setForm({ ...form, projectId: e.target.value }); setError(''); }}
                            className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary">
                            <option value="" className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">Select project</option>
                            {projects.map(p => <option key={p._id} value={p._id} className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">{p.name}</option>)}
                        </select>
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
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

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [modal, setModal] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchTasks = async () => {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (statusFilter) params.append('status', statusFilter);
        if (priorityFilter) params.append('priority', priorityFilter);
        params.append('page', page);
        params.append('limit', 6);
        const res = await API.get(`/tasks?${params}`);
        setTasks(res.data.data);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
    };

    useEffect(() => {
        Promise.all([
            API.get('/projects'),
            API.get('/auth/users'),
        ]).then(([pRes, uRes]) => {
            setProjects(pRes.data.data);
            setUsers(uRes.data.data);
        }).catch(console.error);
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTasks().finally(() => setLoading(false));
        }, 300);
        return () => clearTimeout(timer);
    }, [search, statusFilter, priorityFilter, page]);

    useEffect(() => { setPage(1); }, [search, statusFilter, priorityFilter]);

    const handleSave = (task, type) => {
        if (type === 'create') setTasks(prev => [task, ...prev]);
        else setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    };

    const handleDelete = (id) => {
        setDeleteTarget(id);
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

    const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    return (
        <div className="max-w-[1440px]">
            <AnimatePresence>
                {modal !== null && (
                    <TaskModal
                        task={modal === 'create' ? null : modal}
                        projects={projects} users={users}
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

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-on-surface dark:text-white">All Tasks</h1>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mt-1">Manage and monitor progress across all active projects.</p>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setModal('create')}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md hover:bg-primary-dark transition">
                    + Create Task
                </motion.button>
            </motion.div>

            {/* Search + Filters */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-4 mb-6 flex flex-wrap gap-3 items-center">
                <div className="flex items-center gap-2 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg px-4 py-2.5 flex-1 min-w-[200px]">
                    <svg className="w-4 h-4 text-outline" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search tasks by title..."
                        className="bg-transparent text-sm text-on-surface dark:text-white focus:outline-none flex-1" />
                </div>

                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                    className="px-4 py-2.5 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm text-on-surface dark:text-white focus:outline-none focus:border-primary min-w-[140px]">
                    <option value="" className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">Status: All</option>
                    {['Backlog', 'In Progress', 'Completed'].map(s => <option key={s} className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">{s}</option>)}
                </select>

                <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}
                    className="px-4 py-2.5 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm text-on-surface dark:text-white focus:outline-none focus:border-primary min-w-[140px]">
                    <option value="" className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">Priority: All</option>
                    {['Low', 'Medium', 'High'].map(p => <option key={p} className="bg-white dark:bg-[#2a2a30] text-on-surface dark:text-white">{p}</option>)}
                </select>
            </motion.div>

            {/* Task Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-5 animate-pulse space-y-3">
                            <div className="flex gap-2"><div className="h-5 w-20 bg-surface-high dark:bg-white/5 rounded-full" /><div className="h-5 w-16 bg-surface-high dark:bg-white/5 rounded-full" /></div>
                            <div className="h-4 bg-surface-high dark:bg-white/5 rounded w-3/4" />
                            <div className="h-3 bg-surface-container dark:bg-white/10 rounded w-full" />
                            <div className="h-3 bg-surface-container dark:bg-white/10 rounded w-2/3" />
                        </div>
                    ))}
                </div>
            ) : tasks.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-16 text-center">
                    <svg className="w-12 h-12 text-primary/40 dark:text-primary/20 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    <h3 className="font-heading text-lg font-semibold text-on-surface dark:text-white mb-2">No tasks found</h3>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mb-5">Try adjusting your filters or create a new task.</p>
                    <button onClick={() => setModal('create')}
                        className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-dark transition">
                        + Create Task
                    </button>
                </motion.div>
            ) : (
                <>
                    <motion.div variants={container} initial="hidden" animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {tasks.map(task => (
                            <motion.div key={task._id} variants={fadeUp}
                                whileHover={{ y: -3 }} transition={{ type: 'spring', stiffness: 300 }}
                                className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-5 flex flex-col gap-3 group hover:shadow-card-hover transition-shadow duration-300">
                                {/* Tags */}
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-2 flex-wrap">
                                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-surface-container dark:bg-white/5 text-on-surface-variant dark:text-white/60 uppercase tracking-wide">
                                            {task.projectId?.name || 'No Project'}
                                        </span>
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide ${PRIORITY_STYLES[task.priority]} ${task.priority === 'High' ? 'dark:bg-red-950/30 dark:text-red-300' : task.priority === 'Medium' ? 'dark:bg-amber-950/30 dark:text-amber-300' : 'dark:bg-green-950/30 dark:text-green-300'}`}>
                                            {task.priority} Priority
                                        </span>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                            onClick={() => setModal(task)}
                                            title="Edit Task"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-container dark:hover:bg-white/5 text-on-surface-variant dark:text-white/60">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </motion.button>
                                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                            onClick={() => handleDelete(task._id)}
                                            title="Delete Task"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-sm text-on-surface dark:text-red-400">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </motion.button>
                                    </div>
                                </div>

                                {/* Title + desc */}
                                <div>
                                    <h3 className="font-heading font-semibold text-on-surface dark:text-white">{task.title}</h3>
                                    {task.description && (
                                        <p className="text-sm text-on-surface-variant dark:text-white/60 mt-1 line-clamp-2">{task.description}</p>
                                    )}
                                </div>

                                {/* Due date */}
                                {task.dueDate && (
                                    <div className="flex items-center gap-1.5 text-xs text-on-surface-variant dark:text-white/40">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span>Due: {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</span>
                                    </div>
                                )}

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/50 dark:border-white/5">
                                    <div className="flex items-center gap-2">
                                        {task.assignedTo ? (
                                            <>
                                                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold">
                                                    {initials(task.assignedTo.name)}
                                                </div>
                                                <span className="text-xs text-on-surface-variant dark:text-white/60">{task.assignedTo.name}</span>
                                            </>
                                        ) : (
                                            <span className="text-xs text-outline dark:text-white/30">Unassigned</span>
                                        )}
                                    </div>
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[task.status]} ${task.status === 'Completed' ? 'dark:bg-green-950/30 dark:text-green-300' : task.status === 'In Progress' ? 'dark:bg-blue-950/30 dark:text-blue-300' : 'dark:bg-white/5 dark:text-white/60'}`}>
                                        {task.status}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="flex items-center justify-between mt-6">
                            <p className="text-sm text-on-surface-variant dark:text-white/50">
                                Showing {tasks.length} of {total} tasks
                            </p>
                            <div className="flex items-center gap-2">
                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant dark:border-white/10 text-on-surface-variant dark:text-white/50 hover:bg-surface-container dark:hover:bg-white/5 disabled:opacity-30 transition text-sm">
                                    ‹
                                </motion.button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                    <motion.button key={p} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                        onClick={() => setPage(p)}
                                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition ${p === page
                                                ? 'bg-primary text-white shadow-md'
                                                : 'border border-outline-variant dark:border-white/10 text-on-surface-variant dark:text-white/50 hover:bg-surface-container dark:hover:bg-white/5'
                                            }`}>
                                        {p}
                                    </motion.button>
                                ))}

                                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant dark:border-white/10 text-on-surface-variant dark:text-white/50 hover:bg-surface-container dark:hover:bg-white/5 disabled:opacity-30 transition text-sm">
                                    ›
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </>
            )}
        </div>
    );
}