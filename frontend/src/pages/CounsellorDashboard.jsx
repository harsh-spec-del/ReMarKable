import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import GlassCard from '../components/GlassCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Clock, ChevronRight } from 'lucide-react';

const CounsellorDashboard = () => {
    const [submissions, setSubmissions] = useState([]);
    const [selectedSub, setSelectedSub] = useState(null);
    
    useEffect(() => { fetchSubmissions(); }, []);

    const fetchSubmissions = async () => {
        try {
            const res = await api.get('/submissions/');
            setSubmissions(res.data);
        } catch(err) { console.error(err); }
    };

    const pendingSubmissions = submissions.filter(s => s.status === 'Pending');
    const reviewedSubmissions = submissions.filter(s => s.status !== 'Pending');

    return (
        <div className="max-w-7xl mx-auto flex gap-6 relative min-h-[80vh]">
            <div className={`transition-all duration-300 flex-1 space-y-8 ${selectedSub ? 'opacity-40 pointer-events-none' : ''}`}>
                <GlassCard className="bg-white border-gray-200 p-8 md:p-10 relative overflow-hidden shadow-sm">
                    <div className="relative z-10">
                        <p className="font-bold text-indigo-600 uppercase tracking-widest text-xs mb-3">HOD / Counsellor Portal</p>
                        <h1 className="text-4xl font-heading text-gray-900 mb-6">Command Center</h1>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-gray-50 border border-gray-100 px-6 py-5 rounded-2xl shadow-sm">
                                <div className="text-4xl font-heading text-indigo-600">{pendingSubmissions.length}</div>
                                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-2">Pending Review</div>
                            </div>
                            <div className="bg-gray-50 border border-gray-100 px-6 py-5 rounded-2xl shadow-sm">
                                <div className="text-4xl font-heading text-gray-500">{reviewedSubmissions.length}</div>
                                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-2">Total Reviewed</div>
                            </div>
                        </div>
                    </div>
                </GlassCard>

                {pendingSubmissions.length > 0 ? (
                    <div className="space-y-4">
                        <h2 className="text-lg font-heading text-gray-800 px-1 tracking-wide">Action Required</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {pendingSubmissions.map((sub, i) => (
                                <motion.div 
                                    whileHover={{ y: -2 }}
                                    onClick={() => setSelectedSub(sub)}
                                    key={sub.id} 
                                    className="glass-card cursor-pointer p-5 relative overflow-hidden group shadow border-gray-200"
                                >
                                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">
                                        <ChevronRight size={18} className="text-indigo-500" />
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center font-heading text-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                                            {sub.student?.user?.first_name?.[0] || 'U'}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-900 leading-tight">
                                                {sub.student?.user?.first_name} {sub.student?.user?.last_name?.replace('None', '')}
                                            </h3>
                                            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-1">
                                                {sub.module}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                        <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-1">{sub.category.category_name}</p>
                                        <p className="font-bold text-sm text-gray-800 truncate">{sub.achievement_type}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <GlassCard className="text-center py-16 border-dashed border-gray-300 shadow-none bg-gray-50">
                        <Check size={48} className="mx-auto text-green-500/40 mb-4" />
                        <p className="text-gray-700 font-bold text-xl tracking-tight">Inbox Zero</p>
                        <p className="text-gray-500 font-medium text-sm mt-2">All student submissions have been reviewed.</p>
                    </GlassCard>
                )}

                {reviewedSubmissions.length > 0 && (
                    <div className="space-y-4 pt-6">
                        <h2 className="text-sm font-heading text-gray-500 px-1 tracking-wide uppercase">Recently Reviewed</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {reviewedSubmissions.slice(0, 6).map((sub) => (
                                <div key={sub.id} onClick={() => setSelectedSub(sub)} className="glass-card cursor-pointer p-4 flex items-center justify-between group shadow-sm bg-white hover:bg-gray-50 border-gray-200">
                                     <div>
                                        <h3 className="font-bold text-gray-800 text-sm">
                                            {sub.student.user.first_name}
                                        </h3>
                                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-0.5 max-w-[150px] truncate">{sub.achievement_type}</p>
                                    </div>
                                    <div className={`px-2.5 py-1 rounded-md text-[9px] uppercase font-bold tracking-widest ${sub.status === 'Approved' ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                                        {sub.status}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Quick-Look Context Panel */}
            <AnimatePresence>
                {selectedSub && (
                    <>
                        {/* Overlay */}
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm"
                            onClick={() => setSelectedSub(null)}
                        />
                        
                        <motion.div 
                            initial={{ x: '100%', opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '100%', opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-full w-full md:w-[500px] z-50 p-4 md:p-6 overscroll-contain overflow-y-auto"
                        >
                            <div className="bg-white shadow-2xl w-full min-h-full rounded-2xl p-6 md:p-8 flex flex-col relative border border-gray-200">
                                
                                <button 
                                    onClick={() => setSelectedSub(null)}
                                    className="absolute top-6 right-6 p-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-full transition-all text-gray-400 hover:text-gray-700"
                                >
                                    <X size={20} />
                                </button>
                                
                                <h2 className="text-2xl font-heading text-gray-900 mb-8 border-b border-gray-100 pb-4">Review Submission</h2>
                                
                                <QuickLookPanel sub={selectedSub} onClose={() => setSelectedSub(null)} onSuccess={fetchSubmissions} />
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

const QuickLookPanel = ({ sub, onClose, onSuccess }) => {
    const defaultPoints = sub.category.rules[sub.achievement_type] || 0;
    const [status, setStatus] = useState(sub.status);
    const [points, setPoints] = useState(sub.points_awarded || defaultPoints);
    const [remarks, setRemarks] = useState(sub.remarks || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async (newStatus) => {
        setIsSaving(true);
        setStatus(newStatus);
        try {
            await api.patch(`/submissions/${sub.id}/verify/`, {
                status: newStatus,
                points_awarded: points,
                remarks
            });
            onSuccess();
            setTimeout(onClose, 300); 
        } catch(err) {
            console.error(err);
            alert("Error saving review");
            setStatus(sub.status);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col space-y-6">
            <div className="bg-gray-50 border border-gray-200 p-5 rounded-xl shadow-sm">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Student Profile</p>
                <h3 className="text-xl font-bold text-gray-900">{sub.student?.user?.first_name} {sub.student?.user?.last_name?.replace('None', '')}</h3>
                <div className="flex gap-2 mt-3">
                    <span className="px-3 py-1 bg-white border border-gray-200 rounded-md text-[10px] font-bold text-gray-600 uppercase tracking-wider">{sub.student.department}</span>
                    <span className="px-3 py-1 bg-white border border-gray-200 rounded-md text-[10px] font-bold text-gray-600 uppercase tracking-wider">Year {sub.student.year}</span>
                </div>
            </div>

            <div className="space-y-5 flex-1 p-2">
                <div>
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">Category & Type</p>
                    <p className="text-lg font-bold text-gray-900">{sub.category.category_name}</p>
                    <p className="text-sm text-gray-600 font-medium mt-1">{sub.achievement_type}</p>
                </div>
                
                <div className="pt-2">
                    <a href={sub.proof_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-bold bg-sky-50 border border-sky-100 text-sky-600 px-4 py-3 rounded-xl hover:bg-sky-100 transition-all w-full justify-center">
                        Open Attached Evidence
                    </a>
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2">Award Points</label>
                    <input 
                        type="number" 
                        value={points}
                        onChange={e => setPoints(e.target.value)}
                        className="w-full text-2xl px-5 py-3 bg-white border border-gray-300 rounded-xl font-bold text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all"
                    />
                    <p className="text-[11px] text-gray-500 mt-2 font-medium">Default rules defined: <span className="text-gray-900 font-bold">{defaultPoints} pts</span></p>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2">Remarks (Optional)</label>
                    <textarea 
                        placeholder="Add HOD feedback..."
                        value={remarks}
                        onChange={e => setRemarks(e.target.value)}
                        className="w-full px-5 py-3 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none min-h-[100px] resize-none"
                    />
                </div>
            </div>

            {sub.status === 'Pending' ? (
                <div className="flex gap-3 justify-end mt-auto pt-6 border-t border-gray-100">
                    <button 
                        onClick={() => handleSave('Rejected')}
                        disabled={isSaving}
                        className="px-6 py-3 rounded-xl font-bold text-sm bg-white text-gray-500 border border-gray-300 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all disabled:opacity-50"
                    >
                        Reject
                    </button>
                    <button 
                        onClick={() => handleSave('Approved')}
                        disabled={isSaving}
                        className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all disabled:opacity-50"
                    >
                        {isSaving ? 'Processing...' : 'Approve & Award'}
                    </button>
                </div>
            ) : (
                <div className="mt-auto pt-6 border-t border-gray-100 text-center">
                    <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl border font-bold text-xs uppercase tracking-widest ${sub.status === 'Approved' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                        {sub.status === 'Approved' ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                        {sub.status} Reviewed
                    </div>
                </div>
            )}
        </div>
    );
};

export default CounsellorDashboard;
