import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';
import { PlusCircle, Clock, CheckCircle, XCircle, Activity, Target, Zap, Medal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';

const StudentDashboard = () => {
    const { user, profileId } = useAuth();
    const [submissions, setSubmissions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [activeModule, setActiveModule] = useState('Sports');

    const [selectedCategory, setSelectedCategory] = useState('');
    const [achievementType, setAchievementType] = useState('');
    const [proofUrl, setProofUrl] = useState('');

    useEffect(() => {
        fetchSubmissions();
        fetchCategories();
    }, []);

    const fetchSubmissions = async () => {
        try {
            const res = await api.get('/submissions/');
            setSubmissions(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories/');
            setCategories(res.data);
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/submissions/', {
                student_id: profileId,
                module: activeModule,
                category_id: selectedCategory,
                achievement_type: achievementType,
                proof_url: proofUrl,
            });
            setShowForm(false);
            setProofUrl('');
            setAchievementType('');
            setSelectedCategory('');
            fetchSubmissions();
        } catch (err) {
            console.error(err);
            alert("Error submitting. Please try again.");
        }
    };

    const filteredCategories = categories.filter(c => c.module === activeModule);
    const selectedCatObj = categories.find(c => String(c.id) === String(selectedCategory));
    let availableTypes = [];
    if (selectedCatObj && selectedCatObj.rules) availableTypes = Object.keys(selectedCatObj.rules);

    const totalPoints = submissions.filter(s => s.status === 'Approved').reduce((acc, curr) => acc + curr.points_awarded, 0);
    const sportsPoints = submissions.filter(s => s.status === 'Approved' && s.module === 'Sports').reduce((acc, curr) => acc + curr.points_awarded, 0);
    const academicsPoints = submissions.filter(s => s.status === 'Approved' && s.module === 'Academics').reduce((acc, curr) => acc + curr.points_awarded, 0);

    return (
        <div className="max-w-7xl mx-auto py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* 1. Welcome Card */}
                <GlassCard className="md:col-span-2 relative overflow-hidden bg-white border border-gray-100 p-8 md:p-10 flex flex-col justify-center min-h-[200px]">
                    <div className="relative z-10">
                        <p className="font-bold text-indigo-600 uppercase tracking-widest text-xs mb-2">Student Portal</p>
                        <h1 className="text-4xl font-heading text-gray-900 mb-2">
                            Welcome back, {user?.first_name}
                        </h1>
                        <p className="text-gray-500 font-medium max-w-lg mt-2 text-sm leading-relaxed">
                            Track your performance trajectory, submit new achievements, and watch your metrics climb the corporate ReMarKable Leaderboard.
                        </p>
                    </div>
                </GlassCard>

                {/* 2. Action Tile */}
                <GlassCard className="md:col-span-1 bg-white flex flex-col justify-between p-8 text-center border-gray-100 relative group overflow-hidden transition-shadow">
                    <div className="mb-6 relative z-10">
                        <div className="mx-auto w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-4 text-indigo-600 border border-indigo-100">
                            <Target size={24} strokeWidth={2} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Log Achievement</h2>
                        <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mt-1">Sports & Academics</p>
                    </div>
                    <GradientButton className="w-full relative z-10" onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Close Document' : 'Submit New'}
                    </GradientButton>
                </GlassCard>

                {/* Submission Form Overlay */}
                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ type: "spring", stiffness: 200, damping: 25 }}
                            className="col-span-1 md:col-span-3 overflow-hidden origin-top"
                        >
                            <GlassCard className="bg-white border-gray-200 shadow-xl p-8 my-2">
                                <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                                    <h2 className="text-2xl font-heading text-gray-900">Record New Milestone</h2>
                                    <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"><XCircle size={20} /></button>
                                </div>

                                <div className="flex bg-gray-100 rounded-xl p-1 mb-8 max-w-sm mx-auto">
                                    {['Sports', 'Academics'].map(m => (
                                        <button
                                            key={m} type="button"
                                            onClick={() => { setActiveModule(m); setSelectedCategory(''); setAchievementType(''); }}
                                            className={`flex-1 py-2 text-xs uppercase tracking-widest font-bold rounded-lg transition-all ${activeModule === m ? 'bg-white text-indigo-600 shadow' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'}`}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 px-1">Engagement Level</label>
                                            <select
                                                required value={selectedCategory}
                                                onChange={(e) => { setSelectedCategory(e.target.value); setAchievementType(''); }}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all"
                                            >
                                                <option value="">Select Category...</option>
                                                {filteredCategories.map(c => (
                                                    <option key={c.id} value={c.id}>{c.category_name}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 px-1">Achievement Rank</label>
                                            <select
                                                required value={achievementType}
                                                onChange={(e) => setAchievementType(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all disabled:opacity-50"
                                                disabled={!selectedCategory}
                                            >
                                                <option value="">Select Ranking / Type...</option>
                                                {availableTypes.map(t => (
                                                    <option key={t} value={t}>{t} (~{selectedCatObj.rules[t]} pts)</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 px-1">Verifiable Proof URI</label>
                                        <input
                                            type="url" required
                                            placeholder="https://drive.google.com/..."
                                            value={proofUrl}
                                            onChange={(e) => setProofUrl(e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl font-medium text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-transparent focus:outline-none transition-all"
                                        />
                                    </div>

                                    <div className="pt-4 flex justify-end">
                                        <GradientButton type="submit" className="w-auto px-10 py-3 text-sm">
                                            Submit
                                        </GradientButton>
                                    </div>
                                </form>
                            </GlassCard>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* 3. Small Stats Tile */}
                <GlassCard className="md:col-span-1 bg-white border-gray-100 p-6 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                            <Activity className="text-indigo-600" size={24} />
                        </div>
                        <div>
                            <h3 className="text-gray-500 text-xs font-bold uppercase tracking-widest">Total Score</h3>
                            <p className="text-3xl font-heading text-gray-900"><CountUp end={totalPoints} duration={2} /> <span className="text-xs text-gray-400 font-body">PTS</span></p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Sports</p>
                            <p className="font-bold text-gray-800"><CountUp end={sportsPoints} /> <span className="text-[10px] text-indigo-500">PTS</span></p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Academics</p>
                            <p className="font-bold text-gray-800"><CountUp end={academicsPoints} /> <span className="text-[10px] text-sky-500">PTS</span></p>
                        </div>
                    </div>
                </GlassCard>

                {/* 4. Submissions History */}
                <GlassCard className="md:col-span-2 bg-white border-gray-100 p-0 overflow-hidden flex flex-col min-h-[300px]">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center sticky top-0 z-10">
                        <h2 className="text-lg font-heading text-gray-800 tracking-wide">Activity Ledger</h2>
                        <span className="text-[10px] bg-gray-200 text-gray-600 px-3 py-1 rounded-full uppercase tracking-widest font-bold">
                            {submissions.length} Records
                        </span>
                    </div>

                    <div className="p-4 flex-1 overflow-y-auto max-h-[350px]">
                        {submissions.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 py-12">
                                <Zap size={40} className="mb-3 opacity-50" />
                                <p className="font-bold tracking-widest uppercase text-xs">Awaiting First Entry</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {submissions.map((sub, i) => (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                        key={sub.id}
                                        className={`p-4 rounded-xl flex items-center justify-between group transition-all border shadow-sm ${sub.status === 'Approved' ? 'bg-green-50/50 border-green-100' : sub.status === 'Rejected' ? 'bg-red-50/50 border-red-100' : 'bg-white border-gray-100'}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${sub.status === 'Approved' ? 'bg-green-100 text-green-600' : 'bg-gray-50 text-gray-400 border border-gray-100'}`}>
                                                {sub.status === 'Approved' && sub.achievement_type === 'Winner' ? <Medal size={18} strokeWidth={2} className="text-yellow-500" /> : <Target size={18} strokeWidth={2} />}
                                            </div>

                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900 tracking-tight">
                                                    {sub.category?.category_name || 'Generic Entry'} &bull; <span className="text-gray-600 font-medium">{sub.achievement_type}</span>
                                                </h3>
                                                <p className="text-[10px] font-bold text-gray-500 uppercase mt-1 tracking-widest">
                                                    {sub.module} &nbsp;|&nbsp; {new Date(sub.submitted_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1.5">
                                            <span className={`inline-flex items-center gap-1 font-bold text-[10px] px-2.5 py-1 rounded-md border uppercase tracking-widest ${sub.status === 'Approved' ? 'text-green-600 bg-green-50 border-green-200' : sub.status === 'Rejected' ? 'text-red-600 bg-red-50 border-red-200' : 'text-yellow-600 bg-yellow-50 border-yellow-200'}`}>
                                                {sub.status === 'Approved' ? <CheckCircle size={10} /> : sub.status === 'Rejected' ? <XCircle size={10} /> : <Clock size={10} />}
                                                {sub.status}
                                            </span>
                                            {sub.points_awarded > 0 && (
                                                <span className="font-heading text-lg text-indigo-600">
                                                    +{sub.points_awarded} <span className="text-[9px] font-body text-gray-400">PTS</span>
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default StudentDashboard;
