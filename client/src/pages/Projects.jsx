import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import ConfirmModal from '../components/ConfirmModal';

const CARD_GRADIENTS = [
    'from-blue-100 to-indigo-200',
    'from-purple-100 to-pink-200',
    'from-emerald-100 to-teal-200',
    'from-amber-100 to-orange-200',
    'from-sky-100 to-cyan-200',
    'from-rose-100 to-red-200',
];

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

function ProjectModal({ project, onClose, onSave }) {
    const [form, setForm] = useState({ name: project?.name || '', description: project?.description || '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return setError('Project name is required');
        setLoading(true);
        try {
            if (project) {
                const { data } = await API.put(`/projects/${project._id}`, form);
                onSave(data.data, 'edit');
                toast.success('Project updated');
            } else {
                const { data } = await API.post('/projects', form);
                onSave(data.data, 'create');
                toast.success('Project created');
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
                className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-2xl w-full max-w-md p-6"
                onClick={e => e.stopPropagation()}>
                <h2 className="font-heading text-xl font-bold text-on-surface dark:text-white mb-5">
                    {project ? 'Edit Project' : 'Create New Project'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Project Name *</label>
                        <input value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); setError(''); }}
                            placeholder="e.g. Marketing Campaign"
                            className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </div>
                    <div>
                        <label className="block text-sm text-on-surface-variant dark:text-white/60 mb-1.5">Description</label>
                        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                            placeholder="What's this project about?"
                            rows={3}
                            className="w-full px-4 py-3 bg-surface-low dark:bg-[#323238] border border-outline-variant dark:border-white/10 rounded-lg text-sm dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none" />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 border border-outline-variant dark:border-white/10 rounded-lg text-sm text-on-surface-variant dark:text-white/60 hover:bg-surface-container dark:hover:bg-white/5 transition">
                            Cancel
                        </button>
                        <button type="submit" disabled={loading}
                            className="flex-1 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-dark transition disabled:opacity-50">
                            {loading ? 'Saving...' : project ? 'Save Changes' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
}

export default function Projects() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null); // null | 'create' | project object
    const [deleteTarget, setDeleteTarget] = useState(null); // null | project_id

    useEffect(() => {
        API.get('/projects').then(res => setProjects(res.data.data)).finally(() => setLoading(false));
    }, []);

    const handleSave = (project, type) => {
        if (type === 'create') setProjects(prev => [project, ...prev]);
        else setProjects(prev => prev.map(p => p._id === project._id ? project : p));
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            await API.delete(`/projects/${deleteTarget}`);
            setProjects(prev => prev.filter(p => p._id !== deleteTarget));
            toast.success('Project deleted');
        } catch {
            toast.error('Failed to delete');
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="max-w-[1440px]">
            <AnimatePresence>
                {modal !== null && (
                    <ProjectModal
                        project={modal === 'create' ? null : modal}
                        onClose={() => setModal(null)}
                        onSave={handleSave}
                    />
                )}
                {deleteTarget !== null && (
                    <ConfirmModal
                        isOpen={deleteTarget !== null}
                        title="Delete Project"
                        message="Are you sure you want to delete this project? This will permanently delete all associated tasks."
                        onConfirm={confirmDelete}
                        onCancel={() => setDeleteTarget(null)}
                    />
                )}
            </AnimatePresence>

            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-on-surface dark:text-white">Projects Portfolio</h1>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mt-1">Manage and track your active workspace initiatives.</p>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setModal('create')}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md hover:bg-primary-dark transition">
                    + Create New Project
                </motion.button>
            </motion.div>

            {/* Stats row */}
            <motion.div variants={container} initial="hidden" animate="show"
                className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'ACTIVE PROJECTS', value: projects.length },
                    { label: 'IN PROGRESS', value: projects.length },
                    { label: 'COMPLETED', value: 0 },
                    { label: 'AVG. TASKS', value: '-' },
                ].map(s => (
                    <motion.div key={s.label} variants={fadeUp}
                        className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-5 hover:shadow-card-hover transition-shadow duration-300">
                        <p className="text-xs font-semibold text-on-surface-variant dark:text-white/50 uppercase tracking-wide mb-2">{s.label}</p>
                        <p className="font-heading text-3xl font-bold text-on-surface dark:text-white">{s.value}</p>
                    </motion.div>
                ))}
            </motion.div>

            {/* Project Cards */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card overflow-hidden animate-pulse">
                            <div className="h-32 bg-surface-high dark:bg-white/5" />
                            <div className="p-5 space-y-3">
                                <div className="h-4 bg-surface-high dark:bg-white/5 rounded w-3/4" />
                                <div className="h-3 bg-surface-container dark:bg-white/10 rounded w-full" />
                                <div className="h-3 bg-surface-container dark:bg-white/10 rounded w-2/3" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <motion.div variants={container} initial="hidden" animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {projects.map((project, i) => (
                        <motion.div key={project._id} variants={fadeUp}
                            whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300 }}
                            className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card overflow-hidden cursor-pointer group hover:shadow-card-hover transition-shadow duration-300">
                            {/* Color banner */}
                            <div className={`h-32 bg-gradient-to-br ${CARD_GRADIENTS[i % CARD_GRADIENTS.length]} relative`}
                                onClick={() => navigate(`/projects/${project._id}`)}>
                                <span className="absolute top-3 left-3 text-xs font-semibold bg-white/70 dark:bg-[#2a2a30]/70 backdrop-blur-sm text-on-surface dark:text-white px-2.5 py-1 rounded-full uppercase tracking-wide">
                                    Active
                                </span>
                            </div>

                            <div className="p-5">
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-heading font-semibold text-on-surface dark:text-white group-hover:text-primary transition-colors cursor-pointer"
                                        onClick={() => navigate(`/projects/${project._id}`)}>
                                        {project.name}
                                    </h3>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                            onClick={() => setModal(project)}
                                            title="Edit Project"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-surface-container dark:hover:bg-white/5 text-on-surface-variant dark:text-white/60">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </motion.button>
                                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                            onClick={(e) => { e.stopPropagation(); setDeleteTarget(project._id); }}
                                            title="Delete Project"
                                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-on-surface-variant dark:text-red-400">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </motion.button>
                                    </div>
                                </div>

                                <p className="text-sm text-on-surface-variant dark:text-white/60 line-clamp-2 mb-4">
                                    {project.description || 'No description provided.'}
                                </p>

                                <div className="flex items-center justify-between text-xs text-on-surface-variant dark:text-white/40">
                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span>Created: {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {/* Add New Project Card */}
                    <motion.div variants={fadeUp}
                        whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300 }}
                        onClick={() => setModal('create')}
                        className="bg-white dark:bg-[#2a2a30]/50 rounded-2xl border-2 border-dashed border-outline-variant dark:border-white/10 hover:border-primary hover:bg-surface-low dark:hover:bg-white/5 cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[200px] gap-3 group">
                        <div className="w-12 h-12 rounded-full border-2 border-dashed border-outline-variant dark:border-white/10 group-hover:border-primary flex items-center justify-center text-2xl transition-colors text-on-surface dark:text-white">
                            +
                        </div>
                        <div className="text-center">
                            <p className="font-semibold text-on-surface-variant dark:text-white/60 group-hover:text-primary transition-colors text-sm">Add New Project</p>
                            <p className="text-xs text-outline dark:text-white/30 mt-0.5">Start a new initiative for your team</p>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}