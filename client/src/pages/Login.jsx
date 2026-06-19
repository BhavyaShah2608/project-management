import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const validate = () => {
        const e = {};
        if (!formData.email) e.email = 'Email is required';
        if (!formData.password) e.password = 'Password is required';
        return e;
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrors({ ...errors, [e.target.name]: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) return setErrors(errs);
        setErrors({});
        setLoading(true);
        try {
            const { data } = await API.post('/auth/login', formData);
            login(data.token, data.user);
            toast.success('Welcome back!');
            navigate('/dashboard');
        } catch (err) {
            const errMsg = err.response?.data?.message || 'Invalid email or password';
            toast.error(errMsg);
            setErrors({ general: errMsg, email: errMsg, password: errMsg });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-surface dark:bg-[#1b1b20] flex flex-col items-center justify-center px-4 transition-colors duration-300">
            <h1 className="font-heading text-3xl font-bold text-primary dark:text-white mb-1">ProFlow Manager</h1>
            <p className="text-on-surface-variant dark:text-white/50 text-sm mb-8">Enter your credentials to access your workspace</p>

            <div className="bg-white dark:bg-[#2a2a30] border border-outline-variant/30 dark:border-white/10 rounded-2xl shadow-card w-full max-w-md p-8 transition-colors duration-300">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {errors.general && (
                        <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg text-center font-medium">
                            {errors.general}
                        </div>
                    )}
                    <div>
                        <label className="block text-xs font-semibold text-on-surface-variant dark:text-white/60 uppercase tracking-wide mb-1.5">Email Address</label>
                        <div className="relative">
                            <svg className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <input
                                type="email" name="email" value={formData.email} onChange={handleChange}
                                placeholder="bhavya@example.com"
                                className="w-full pl-9 pr-4 py-3 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg text-sm text-on-surface dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <div className="flex justify-between mb-1.5">
                            <label className="text-xs font-semibold text-on-surface-variant dark:text-white/60 uppercase tracking-wide">Password</label>
                        </div>
                        <div className="relative">
                            <svg className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            <input
                                type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full pl-9 pr-10 py-3 bg-surface-low dark:bg-white/5 border border-outline-variant dark:border-white/10 rounded-lg text-sm text-on-surface dark:text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline text-sm hover:text-primary transition-colors flex items-center justify-center">
                                {showPassword ? (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                                    </svg>
                                ) : (
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                    </div>

                    <button type="submit" disabled={loading}
                        className="w-full bg-primary text-white py-3 rounded-lg font-semibold text-sm hover:bg-primary-dark transition disabled:opacity-50 flex items-center justify-center gap-2">
                        {loading ? 'Signing in...' : <><span>Sign In</span><span>→</span></>}
                    </button>
                </form>

                <div className="border-t border-outline-variant dark:border-white/10 mt-6 pt-5 text-center">
                    <p className="text-sm text-on-surface-variant dark:text-white/50">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-primary dark:text-primary-container font-semibold hover:underline">Create an account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;