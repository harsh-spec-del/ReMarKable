import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import { Trophy, Mail, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Student');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const success = await login(email, password, role);
            if (success) {
                navigate('/');
            } else {
                setError('Authentication failed. Please check your credentials.');
            }
        } catch (err) {
            console.error('Login Error:', err);
            setError('Connection error. Make sure the backend server is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <GlassCard className="w-full max-w-md">
                <div className="text-center mb-8">
                    <motion.div 
                        initial={{ scale: 0 }} 
                        animate={{ scale: 1 }} 
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="inline-flex p-4 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] text-white mb-4 shadow-lg"
                    >
                        <Trophy size={48} />
                    </motion.div>
                    <h2 className="text-4xl font-heading text-white">Welcome Back</h2>
                    <p className="text-gray-400 font-medium mt-1">Sign in to ReMarKable</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4 text-sm font-bold border border-red-500/20 shadow-inner">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <div className="flex bg-white/5 border border-white/10 p-1 rounded-xl mb-6">
                            {['Student', 'Counsellor'].map(r => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRole(r)}
                                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${role === r ? 'bg-[var(--color-primary)] text-white shadow' : 'text-gray-400 hover:text-white'}`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    )}
                    
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="email" 
                            required
                            placeholder="Email Address" 
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-400"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="password" 
                            required
                            placeholder="Password" 
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:bg-white/10 transition-all font-medium text-white placeholder-gray-400"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    
                    <div className="pt-2">
                        <GradientButton type="submit" disabled={loading}>
                            {loading ? 'Signing in...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </GradientButton>
                    </div>
                    
                    <div className="text-center mt-6">
                        <button 
                            type="button" 
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-sm font-bold text-[var(--color-primary)] hover:text-white transition-colors"
                        >
                            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
                        </button>
                    </div>
                </form>
            </GlassCard>
        </div>
    );
};

export default Login;
