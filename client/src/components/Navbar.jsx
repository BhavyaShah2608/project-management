import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { dark, toggle } = useTheme();

    const handleLogout = () => {
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

    return (
        <header className="h-16 bg-white dark:bg-[#2a2a30] border-b border-outline-variant dark:border-white/10 flex items-center justify-end px-6 fixed top-0 left-[280px] right-0 z-10 transition-colors duration-300">
            <div className="flex items-center gap-3">
                {/* Dark mode toggle */}
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={toggle}
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-surface-low dark:bg-white/10 hover:bg-surface-container dark:hover:bg-white/20 transition-colors"
                    title="Toggle dark mode">
                    {dark ? (
                        <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                        </svg>
                    ) : (
                        <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                    )}
                </motion.button>

                <div className="flex items-center gap-3 border-l border-outline-variant dark:border-white/10 pl-3">
                    <div className="text-right">
                        <p className="text-sm font-semibold text-on-surface dark:text-white">{user?.name}</p>
                        <p className="text-xs text-on-surface-variant dark:text-white/50">Project Member</p>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white text-sm font-semibold">
                        {initials}
                    </div>
                    <button onClick={handleLogout}
                        className="text-sm text-on-surface-variant dark:text-white/60 hover:text-primary transition font-medium">
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Navbar;