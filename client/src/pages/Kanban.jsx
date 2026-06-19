import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DndContext, DragOverlay, PointerSensor, useSensor, useSensors, closestCorners,
} from '@dnd-kit/core';
import {
    SortableContext, verticalListSortingStrategy, useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import toast from 'react-hot-toast';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const COLUMNS = ['Backlog', 'In Progress', 'Completed'];

const COLUMN_STYLES = {
    'Backlog': { bg: 'dark:bg-white/5 bg-surface-container', dot: 'bg-outline', label: 'text-on-surface-variant' },
    'In Progress': { bg: 'dark:bg-blue-900/20 bg-blue-50', dot: 'bg-blue-500', label: 'text-blue-700 dark:text-blue-300' },
    'Completed': { bg: 'dark:bg-green-900/20 bg-green-50', dot: 'bg-green-500', label: 'text-green-700 dark:text-green-300' },
};

const PRIORITY_STYLES = {
    'High': 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    'Medium': 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    'Low': 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400',
};

function TaskCard({ task, onEdit, onDelete, onDone }) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task._id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    const initials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}
            className="bg-white dark:bg-[#2a2a30] rounded-xl shadow-card p-4 cursor-grab active:cursor-grabbing group hover:shadow-card-hover transition-all duration-200 select-none">
            <div className="flex items-start justify-between mb-2">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[task.priority]}`}>
                    {task.priority}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {task.status !== 'Completed' && (
                        <button onClick={(e) => { e.stopPropagation(); onDone(task._id); }}
                            className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-green-50 dark:hover:bg-green-900/30 text-xs text-green-600"
                            title="Mark done">✓</button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                        title="Edit Task"
                        className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-surface-container dark:hover:bg-white/10">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); onDelete(task._id); }}
                        title="Delete Task"
                        className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            <h4 className={`text-sm font-semibold text-on-surface dark:text-white mb-1 ${task.status === 'Completed' ? 'line-through opacity-50' : ''}`}>
                {task.title}
            </h4>

            {task.description && (
                <p className="text-xs text-on-surface-variant dark:text-white/50 line-clamp-2 mb-3">{task.description}</p>
            )}

            <div className="flex items-center justify-between mt-2">
                {task.dueDate && (
                    <span className="text-xs text-on-surface-variant dark:text-white/40 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}
                    </span>
                )}
                {task.assignedTo && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold ml-auto">
                        {initials(task.assignedTo.name)}
                    </div>
                )}
            </div>
        </div>
    );
}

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
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </div>
                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Description</label>
                        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                            rows={2} placeholder="Task details..."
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

export default function Kanban() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [activeTask, setActiveTask] = useState(null);

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    useEffect(() => {
        Promise.all([
            API.get('/tasks?limit=1000'),
            API.get('/projects'),
            API.get('/auth/users'),
        ]).then(([tRes, pRes, uRes]) => {
            setTasks(tRes.data.data);
            setProjects(pRes.data.data);
            setUsers(uRes.data.data);
        }).catch(console.error).finally(() => setLoading(false));
    }, []);

    const tasksByStatus = (status) => tasks.filter(t => t.status === status);

    const handleDragStart = (event) => {
        setActiveTask(tasks.find(t => t._id === event.active.id));
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        setActiveTask(null);
        if (!over) return;

        const draggedTask = tasks.find(t => t._id === active.id);
        const targetStatus = COLUMNS.find(col => col === over.id)
            || tasks.find(t => t._id === over.id)?.status;

        if (!targetStatus || draggedTask.status === targetStatus) return;

        // Optimistic update
        setTasks(prev => prev.map(t => t._id === draggedTask._id ? { ...t, status: targetStatus } : t));

        try {
            await API.put(`/tasks/${draggedTask._id}`, { status: targetStatus });
            toast.success(`Moved to ${targetStatus}`);
        } catch {
            // Revert on error
            setTasks(prev => prev.map(t => t._id === draggedTask._id ? { ...t, status: draggedTask.status } : t));
            toast.error('Failed to update task');
        }
    };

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
        } catch { toast.error('Failed to delete'); }
        finally { setDeleteTarget(null); }
    };

    const handleDone = async (id) => {
        try {
            const { data } = await API.put(`/tasks/${id}`, { status: 'Completed' });
            setTasks(prev => prev.map(t => t._id === id ? data.data : t));
            toast.success('Task completed!');
        } catch { toast.error('Failed to update'); }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
    );

    return (
        <div className="max-w-[1440px]">
            <AnimatePresence>
                {modal !== null && (
                    <TaskModal task={modal === 'create' ? null : modal} projects={projects} users={users}
                        onClose={() => setModal(null)} onSave={handleSave} />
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
                className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-on-surface dark:text-white">Kanban Board</h1>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mt-1">Drag and drop tasks to update their status.</p>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setModal('create')}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md hover:bg-primary-dark transition">
                    + Create Task
                </motion.button>
            </motion.div>

            {/* Kanban columns */}
            <DndContext sensors={sensors} collisionDetection={closestCorners}
                onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {COLUMNS.map(col => {
                        const colTasks = tasksByStatus(col);
                        const style = COLUMN_STYLES[col];

                        return (
                            <SortableContext key={col} id={col} items={colTasks.map(t => t._id)} strategy={verticalListSortingStrategy}>
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    className={`rounded-2xl p-4 min-h-[500px] ${style.bg} transition-colors duration-200`}>
                                    {/* Column header */}
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                                            <h3 className={`font-heading font-semibold text-sm ${style.label}`}>{col}</h3>
                                            <span className="text-xs bg-white dark:bg-white/10 text-on-surface-variant dark:text-white/50 px-2 py-0.5 rounded-full font-medium">
                                                {colTasks.length}
                                            </span>
                                        </div>
                                        <button onClick={() => setModal('create')}
                                            className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-white dark:hover:bg-white/10 text-on-surface-variant dark:text-white/50 transition text-sm">
                                            +
                                        </button>
                                    </div>

                                    {/* Task cards */}
                                    <div className="space-y-3">
                                        {colTasks.map(task => (
                                            <TaskCard key={task._id} task={task}
                                                onEdit={setModal} onDelete={handleDelete} onDone={handleDone} />
                                        ))}

                                        {colTasks.length === 0 && (
                                            <div className="border-2 border-dashed border-outline-variant dark:border-white/10 rounded-xl p-8 text-center">
                                                <p className="text-xs text-outline dark:text-white/30">Drop tasks here</p>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </SortableContext>
                        );
                    })}
                </div>

                {/* Drag overlay */}
                <DragOverlay>
                    {activeTask && (
                        <div className="bg-white dark:bg-[#2a2a30] rounded-xl shadow-2xl p-4 rotate-2 scale-105 opacity-90">
                            <p className="text-sm font-semibold text-on-surface dark:text-white">{activeTask.title}</p>
                        </div>
                    )}
                </DragOverlay>
            </DndContext>
        </div>
    );
}