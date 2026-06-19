import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';
import API from '../api/axios';
import { useTheme } from '../context/ThemeContext';

export default function AuditLogs() {
    const { dark } = useTheme();
    const [logs, setLogs] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [search, setSearch] = useState('');
    const [socketConnected, setSocketConnected] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch initial historical logs (last 100)
        const fetchLogs = async () => {
            try {
                const res = await API.get('/audit-logs');
                if (res.data.success) {
                    setLogs(res.data.data);
                }
            } catch (err) {
                console.error('Failed to fetch audit logs:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();

        // Connect to Socket.io server
        const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');

        socket.on('connect', () => {
            setSocketConnected(true);
        });

        socket.on('disconnect', () => {
            setSocketConnected(false);
        });

        // Listen for new real-time audit logs
        socket.on('audit-log', (newLog) => {
            setLogs((prevLogs) => [newLog, ...prevLogs].slice(0, 100)); // Cap list at 100
        });

        // Clean up socket on unmount
        return () => {
            socket.disconnect();
        };
    }, []);

    // Helper to determine action category
    const getActionCategory = (action) => {
        if (action.startsWith('USER_')) return 'AUTH';
        if (action.startsWith('PROJECT_')) return 'PROJECT';
        if (action.startsWith('TASK_')) return 'TASK';
        return 'SYSTEM';
    };

    // Helper for visual badges
    const getBadgeStyle = (action) => {
        if (action.startsWith('USER_')) {
            return {
                bg: 'bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                )
            };
        }
        if (action.endsWith('_CREATE')) {
            return {
                bg: 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                )
            };
        }
        if (action.endsWith('_UPDATE')) {
            return {
                bg: 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                    </svg>
                )
            };
        }
        if (action.endsWith('_DELETE')) {
            return {
                bg: 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                )
            };
        }
        return {
            bg: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
            icon: (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                </svg>
            )
        };
    };

    // Filter and Search logic
    const filteredLogs = logs.filter((log) => {
        const matchesCategory = filter === 'ALL' || getActionCategory(log.action) === filter;
        const matchesSearch =
            log.userName.toLowerCase().includes(search.toLowerCase()) ||
            log.userEmail.toLowerCase().includes(search.toLowerCase()) ||
            log.action.toLowerCase().includes(search.toLowerCase()) ||
            log.details.toLowerCase().includes(search.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="max-w-[1200px]">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="font-heading text-3xl font-bold text-on-surface dark:text-white">Workspace Audit Logs</h1>
                    <p className="text-on-surface-variant dark:text-white/50 text-sm mt-1">
                        Monitor live real-time activities across your workspace.
                    </p>
                </div>

                {/* Connection Status indicator */}
                <div className="flex items-center gap-2.5 px-4 py-2 bg-white dark:bg-[#2a2a30] rounded-full border border-outline-variant dark:border-white/10 shadow-card self-start">
                    <div className="relative flex h-3 w-3">
                        {socketConnected && (
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        )}
                        <span className={`relative inline-flex rounded-full h-3 w-3 ${socketConnected ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    </div>
                    <span className="text-xs font-semibold text-on-surface-variant dark:text-white/60">
                        {socketConnected ? 'LIVE FEED ACTIVE' : 'RECONNECTING...'}
                    </span>
                </div>
            </motion.div>

            {/* Filter and Search Bar */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white dark:bg-[#2a2a30] p-4 rounded-2xl shadow-card border border-outline-variant dark:border-white/10 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
                
                {/* Search */}
                <div className="relative w-full md:w-80">
                    <input type="text" placeholder="Search logs..." value={search} onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-outline-variant dark:border-white/10 rounded-xl bg-surface-low dark:bg-white/5 text-on-surface dark:text-white placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm transition" />
                    <svg className="w-5 h-5 text-on-surface-variant/50 absolute left-3 top-2.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
                    </svg>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto justify-start md:justify-end">
                    {['ALL', 'AUTH', 'PROJECT', 'TASK'].map((cat) => (
                        <button key={cat} onClick={() => setFilter(cat)}
                            className={`px-4 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition ${filter === cat
                                ? 'bg-primary text-white shadow-md'
                                : 'bg-surface-low dark:bg-white/5 text-on-surface-variant dark:text-white/60 hover:bg-surface-container dark:hover:bg-white/10'
                            }`}>
                            {cat}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Logs Timeline Feed */}
            <div className="relative">
                {/* Visual Timeline Line */}
                <div className="absolute left-6 top-2 bottom-2 w-[2px] bg-slate-200 dark:bg-white/5 hidden sm:block"></div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-3"></div>
                        <p className="text-sm text-on-surface-variant dark:text-white/50">Fetching historical logs...</p>
                    </div>
                ) : filteredLogs.length === 0 ? (
                    <div className="bg-white dark:bg-[#2a2a30] rounded-2xl shadow-card border border-outline-variant dark:border-white/10 p-12 text-center">
                        <svg className="w-12 h-12 text-primary/30 mx-auto mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="font-heading text-lg font-semibold text-on-surface dark:text-white mb-1">No logs found</h3>
                        <p className="text-on-surface-variant dark:text-white/50 text-sm">No workspace activities match your filter criteria.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <AnimatePresence initial={false}>
                            {filteredLogs.map((log) => {
                                const badge = getBadgeStyle(log.action);
                                return (
                                    <motion.div key={log._id} initial={{ opacity: 0, y: -20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25 }}
                                        className="bg-white dark:bg-[#2a2a30] p-4 sm:p-5 rounded-2xl border border-outline-variant dark:border-white/10 shadow-card hover:shadow-card-hover transition-shadow relative flex flex-col sm:flex-row gap-4 items-start justify-between">
                                        
                                        {/* Activity visual content */}
                                        <div className="flex gap-4 items-start w-full">
                                            {/* Action Icon Badge */}
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-inner shrink-0 ${badge.bg}`}>
                                                {badge.icon}
                                            </div>

                                            {/* Details */}
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-sm font-semibold text-on-surface dark:text-white">
                                                        {log.userName}
                                                    </span>
                                                    <span className="text-xs text-on-surface-variant/60 dark:text-white/40">
                                                        ({log.userEmail})
                                                    </span>
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-surface-high dark:bg-white/10 text-on-surface-variant dark:text-white/70 uppercase tracking-wider">
                                                        {log.action.replace('_', ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-on-surface-variant dark:text-white/70 leading-relaxed">
                                                    {log.details}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Timestamp */}
                                        <div className="text-[11px] font-medium text-on-surface-variant/60 dark:text-white/40 self-end sm:self-start bg-surface-low dark:bg-white/5 py-1 px-2.5 rounded-lg border border-outline-variant/30 dark:border-white/5 whitespace-nowrap">
                                            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} — {new Date(log.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}
