import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Trophy } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (location.pathname === '/login') {
        return null;
    }

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="bg-[var(--color-primary)] p-1.5 rounded-lg shadow-sm group-hover:bg-indigo-700 transition-colors">
                        <Trophy size={18} className="text-white" strokeWidth={2} />
                    </div>
                    <span className="text-xl font-heading font-bold text-gray-900 tracking-tight">
                        ReMarKable
                    </span>
                </Link>
                
                {user && (
                    <div className="flex items-center gap-6">
                        <div className="flex gap-1 md:gap-2">
                            <Link to="/" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all font-medium text-sm ${location.pathname === '/' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'}`}>
                                <LayoutDashboard size={18} strokeWidth={2} />
                                <span className="hidden sm:inline">Dashboard</span>
                            </Link>
                            {user.role === 'Student' && (
                                <Link to="/leaderboard" className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all font-medium text-sm ${location.pathname === '/leaderboard' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-600 hover:text-indigo-600 hover:bg-gray-50'}`}>
                                    <Trophy size={18} strokeWidth={2} />
                                    <span className="hidden sm:inline">Leaderboard</span>
                                </Link>
                            )}
                        </div>
                        <div className="flex items-center gap-4 border-l border-gray-200 pl-6">
                            <div className="flex flex-col items-end">
                                <span className="font-bold text-gray-900 text-sm leading-tight">{user.first_name}</span>
                                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
                                    {user.role}
                                </span>
                            </div>
                            <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 border border-indigo-200">
                                {(user.first_name || user.email || '?')[0].toUpperCase()}
                            </div>
                            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-xl hover:bg-red-50 ml-1" title="Sign out">
                                <LogOut size={18} strokeWidth={2} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
