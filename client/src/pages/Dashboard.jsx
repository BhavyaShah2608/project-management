import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

const StatCard = ({ label, value, icon, tag, tagColor }) => (
    <motion.div variants={fadeUp}
        className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-6 flex flex-col gap-3 hover:shadow-card-hover transition-shadow duration-300">
        <div className="flex items-center justify-between">
            <div>{icon}</div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${tagColor}`}>{tag}</span>
        </div>
        <div>
            <p className="text-on-surface-variant dark:text-white/50 text-sm">{label}</p>
            <motion.p className="font-heading text-4xl font-bold text-on-surface dark:text-white mt-1"
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }}>
                {value}
            </motion.p>
        </div>
    </motion.div>
);

const STATUS_COLORS = ['#4e5c8b', '#a5b4fc', '#c6c6d0'];
const PRIORITY_COLORS = ['#ef4444', '#f59e0b', '#86efac'];

export default function Dashboard() {
    const { user } = useAuth();
    const { dark } = useTheme();
    const [stats, setStats] = useState({ projects: 0, tasks: 0, completed: 0, pending: 0 });
    const [statusData, setStatusData] = useState([]);
    const [priorityData, setPriorityData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [projRes, taskRes] = await Promise.all([
                    API.get('/projects'),
                    API.get('/tasks?limit=1000'),
                ]);
                const projects = projRes.data.data;
                const tasks = taskRes.data.data;
                const completed = tasks.filter(t => t.status === 'Completed').length;
                const pending = tasks.filter(t => t.status !== 'Completed').length;

                setStats({ projects: projects.length, tasks: tasks.length, completed, pending });

                setStatusData([
                    { name: 'Backlog', value: tasks.filter(t => t.status === 'Backlog').length },
                    { name: 'In Progress', value: tasks.filter(t => t.status === 'In Progress').length },
                    { name: 'Completed', value: tasks.filter(t => t.status === 'Completed').length },
                ]);

                setPriorityData([
                    { name: 'High', value: tasks.filter(t => t.priority === 'High').length },
                    { name: 'Medium', value: tasks.filter(t => t.priority === 'Medium').length },
                    { name: 'Low', value: tasks.filter(t => t.priority === 'Low').length },
                ]);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const statCards = [
        {
            label: 'Total Projects',
            value: stats.projects,
            icon: (
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
            ),
            tag: 'ACTIVE',
            tagColor: 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-300'
        },
        {
            label: 'Total Tasks',
            value: stats.tasks,
            icon: (
                <svg className="w-6 h-6 text-on-surface-variant dark:text-white/60" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
            ),
            tag: 'STABLE',
            tagColor: 'bg-surface-container dark:bg-white/5 text-on-surface-variant dark:text-white/60'
        },
        {
            label: 'Completed Tasks',
            value: stats.completed,
            icon: (
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            tag: `${stats.tasks ? Math.round((stats.completed / stats.tasks) * 100) : 0}% RATE`,
            tagColor: 'bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-300'
        },
        {
            label: 'Pending Tasks',
            value: stats.pending,
            icon: (
                <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            tag: stats.pending > 5 ? 'CRITICAL' : 'ON TRACK',
            tagColor: stats.pending > 5 ? 'bg-red-50 dark:bg-red-950/30 text-red-500 dark:text-red-300' : 'bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-300'
        },
    ];

    return (
        <div className="max-w-[1440px]">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-on-surface dark:text-white">Dashboard Overview</h1>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mt-1">
                        Welcome back, {user?.name?.split(' ')[0]}. Here's what's happening with your projects today.
                    </p>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => window.location.href = '/projects'}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md hover:bg-primary-dark transition">
                    + Create Project
                </motion.button>
            </motion.div>

            {/* Stat Cards */}
            <motion.div variants={container} initial="hidden" animate="show"
                className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {statCards.map((card) => <StatCard key={card.label} {...card} />)}
            </motion.div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
                {/* Bar chart card */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-6 lg:col-span-2">
                    <h2 className="font-heading text-lg font-semibold text-on-surface dark:text-white mb-1">Task Distribution</h2>
                    <p className="text-on-surface-variant dark:text-white/50 text-xs mb-5">Monitoring workflow status across all active projects.</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={statusData} barSize={40}>
                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: dark ? '#a5a6ae' : '#45464f' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: dark ? '#a5a6ae' : '#45464f' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: dark ? '#2a2a30' : '#ffffff', color: dark ? '#ffffff' : '#000000', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} itemStyle={{ color: dark ? '#ffffff' : '#000000' }} />
                            <Bar dataKey="value" fill="#4e5c8b" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Pie chart card */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                    className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-6">
                    <h2 className="font-heading text-lg font-semibold text-on-surface dark:text-white mb-1">Priority Breakdown</h2>
                    <p className="text-on-surface-variant dark:text-white/50 text-xs mb-4">Resource allocation by task urgency.</p>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie data={priorityData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                                {priorityData.map((_, i) => <Cell key={i} fill={PRIORITY_COLORS[i]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: dark ? '#2a2a30' : '#ffffff', color: dark ? '#ffffff' : '#000000', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} itemStyle={{ color: dark ? '#ffffff' : '#000000' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 mt-2">
                        {priorityData.map((item, i) => (
                            <div key={item.name} className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: PRIORITY_COLORS[i] }} />
                                    <span className="text-on-surface-variant dark:text-white/50">{item.name} Priority</span>
                                </div>
                                <span className="font-semibold text-on-surface dark:text-white">
                                    {stats.tasks ? Math.round((item.value / stats.tasks) * 100) : 0}%
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Empty state if no data */}
            {!loading && stats.tasks === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card p-10 text-center">
                    <svg className="w-12 h-12 text-primary/40 dark:text-primary/20 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    <h3 className="font-heading text-lg font-semibold text-on-surface dark:text-white mb-1">No tasks yet</h3>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm">Create a project and add tasks to see your dashboard come alive.</p>
                </motion.div>
            )}
        </div>
    );
}