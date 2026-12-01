import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { Trophy, Medal, Award, Star, Download } from 'lucide-react';
import CountUp from 'react-countup';

const Leaderboard = () => {
    const { user } = useAuth();
    const [module, setModule] = useState('Overall');
    const [leaders, setLeaders] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get(`/leaderboard/?module=${module}&limit=50`);
                setLeaders(res.data);
            } catch(e) { console.error(e); }
        };
        fetchLeaderboard();
        
        const interval = setInterval(fetchLeaderboard, 10000); // Polling
        return () => clearInterval(interval);
    }, [module]);

    const top3 = leaders.slice(0, 3);
    const rest = leaders.slice(3);

    const handleExport = () => window.print();

    const isCurrentUser = (nameStr) => {
        if (!user) return false;
        return nameStr.includes(user.first_name); 
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, staggerChildren: 0.1 }}
            className="max-w-5xl mx-auto space-y-6 pb-12"
        >
            <GlassCard className="text-center pb-12 overflow-visible bg-white border border-gray-100 shadow-sm relative pt-12">
                <div className="absolute top-6 right-6 z-10">
                    <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-500 hover:text-gray-900 font-bold transition-all text-sm print:hidden bg-gray-50 hover:bg-gray-100 border border-gray-200">
                        <Download size={16} /> Export PDF
                    </button>
                </div>
                
                <h1 className="text-5xl font-heading text-gray-900 mb-2">Hall of Fame</h1>
                <p className="text-indigo-600 font-bold tracking-[0.2em] uppercase text-xs mb-10">Top Performing Students</p>
                
                <div className="inline-flex bg-gray-100 p-1.5 rounded-xl mb-12 border border-gray-200">
                    {['Overall', 'Sports', 'Academics'].map(m => (
                        <button
                            key={m}
                            onClick={() => setModule(m)}
                            className={`px-8 py-2.5 text-sm font-bold rounded-lg transition-all relative ${module === m ? 'text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {module === m && (
                                <motion.div layoutId="nav-pill-lb" transition={{ type: "spring", stiffness: 300, damping: 25 }} className="absolute inset-0 bg-white rounded-lg shadow-sm border border-gray-200 z-[-1]" />
                            )}
                            {m}
                        </button>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div 
                        key={module}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.3 }}
                        className="flex justify-center items-end gap-3 md:gap-6 h-[280px] px-4 relative max-w-4xl mx-auto"
                    >
                        {/* Rank 2 - Silver */}
                        {top3[1] && (
                            <motion.div layoutId={`podium-2-${top3[1].student_id}`} className="w-1/3 md:w-1/4 flex flex-col items-center">
                                <motion.div className="flex flex-col items-center w-full pb-4">
                                    <span className="font-bold text-gray-700 mb-1 truncate w-full text-center text-sm md:text-lg">{top3[1].name.replace(' None', '')}</span>
                                    <div className="font-bold text-gray-600 bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200 text-sm shadow-sm">
                                        <CountUp start={0} end={Number(top3[1].total_points) || 0} duration={2} /> pts
                                    </div>
                                </motion.div>
                                <motion.div initial={{ height: 0 }} animate={{ height: '140px' }} transition={{ duration: 0.8, type: 'spring', damping: 15 }} className="w-full bg-gradient-to-t from-gray-200 to-gray-100 rounded-t-2xl border-t-2 border-x border-gray-300 relative flex justify-center inset-shadow-sm">
                                    <Medal size={42} className="text-gray-400 absolute -top-5 bg-white rounded-full p-2 box-content border border-gray-200 shadow-sm" strokeWidth={2} />
                                    <span className="text-6xl font-heading text-gray-300 opacity-50 absolute bottom-6">2</span>
                                </motion.div>
                            </motion.div>
                        )}
                        
                        {/* Rank 1 - Gold */}
                        {top3[0] && (
                            <motion.div layoutId={`podium-1-${top3[0].student_id}`} className="w-1/3 md:w-1/3 flex flex-col items-center z-10">
                                <motion.div className="flex flex-col items-center w-full pb-6">
                                    <Star size={24} className="text-yellow-400 mb-2 fill-yellow-400" strokeWidth={0} />
                                    <span className="font-bold text-gray-900 text-lg md:text-2xl mb-1 truncate w-full text-center">{top3[0].name.replace(' None', '')}</span>
                                    <div className="font-bold text-yellow-700 bg-yellow-50 px-6 py-2 rounded-full border border-yellow-200 shadow-sm text-sm md:text-base">
                                        <CountUp start={0} end={Number(top3[0].total_points) || 0} duration={2.5} separator="," /> pts
                                    </div>
                                </motion.div>
                                <motion.div initial={{ height: 0 }} animate={{ height: '200px' }} transition={{ duration: 1, type: 'spring', damping: 15 }} className="w-full bg-gradient-to-t from-yellow-200 to-yellow-100 rounded-t-3xl border-t-2 border-x border-yellow-300 relative flex justify-center inset-shadow-sm shadow-[0_-5px_15px_rgba(250,204,21,0.1)]">
                                    <Trophy size={54} className="text-yellow-500 absolute -top-6 bg-white rounded-full p-3 box-content border-2 border-yellow-200 shadow-md" strokeWidth={2} />
                                    <span className="text-8xl font-heading text-yellow-600 opacity-30 absolute bottom-8">1</span>
                                </motion.div>
                            </motion.div>
                        )}
                        
                        {/* Rank 3 - Bronze */}
                        {top3[2] && (
                            <motion.div layoutId={`podium-3-${top3[2].student_id}`} className="w-1/3 md:w-1/4 flex flex-col items-center">
                                <motion.div className="flex flex-col items-center w-full pb-3">
                                    <span className="font-bold text-gray-700 mb-1 truncate w-full text-center text-sm md:text-lg">{top3[2].name.replace(' None', '')}</span>
                                    <div className="font-bold text-[#b08d57] bg-[#f4ece1] px-4 py-1.5 rounded-full border border-[#e1ccb0] text-sm shadow-sm">
                                        <CountUp start={0} end={Number(top3[2].total_points) || 0} duration={2} /> pts
                                    </div>
                                </motion.div>
                                <motion.div initial={{ height: 0 }} animate={{ height: '110px' }} transition={{ duration: 0.8, type: 'spring', damping: 15 }} className="w-full bg-gradient-to-t from-[#e6d5c1] to-[#f4ece1] rounded-t-2xl border-t-2 border-x border-[#cbb08f] relative flex justify-center inset-shadow-sm">
                                    <Award size={38} className="text-[#b08d57] absolute -top-5 bg-white rounded-full p-2 box-content border border-[#e1ccb0] shadow-sm" strokeWidth={2} />
                                    <span className="text-5xl font-heading text-[#b08d57] opacity-40 absolute bottom-4">3</span>
                                </motion.div>
                            </motion.div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </GlassCard>

            {rest.length > 0 && (
                <GlassCard className="p-0 overflow-hidden bg-white border-gray-100 shadow-sm relative z-10">
                    <div className="bg-gray-50 px-8 py-4 border-b border-gray-100 flex items-center font-bold text-xs uppercase tracking-[0.2em] text-gray-500 sticky top-0 z-20">
                        <div className="w-20">Rank</div>
                        <div className="flex-1">Student Data</div>
                        <div className="text-right w-32">Aggregate</div>
                    </div>
                    <div className="p-2">
                        <LayoutGroup>
                            {rest.map((r, i) => (
                                <motion.div 
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, margin: "-50px" }}
                                    transition={{ duration: 0.4, type: 'spring', damping: 15 }}
                                    key={r.student_id} 
                                    className={`flex items-center p-4 mb-2 hover:bg-gray-50 transition-colors rounded-xl border group ${isCurrentUser(r.name) ? 'bg-indigo-50 border-indigo-100 relative' : 'border-transparent'}`}
                                >
                                    {isCurrentUser(r.name) && (
                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-2/3 w-1 bg-indigo-500 rounded-r-md"></div>
                                    )}
                                    <div className="w-20">
                                        <span className="text-2xl font-heading text-gray-400 group-hover:text-indigo-500 transition-colors pl-2">
                                            #{(i + 4).toString().padStart(2, '0')}
                                        </span>
                                    </div>
                                    <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between ml-2">
                                        <div>
                                            <p className={`font-bold text-lg tracking-tight ${isCurrentUser(r.name) ? 'text-gray-900' : 'text-gray-800'}`}>
                                                {r.name.replace(' None', '')}
                                                {isCurrentUser(r.name) && <span className="ml-3 text-[10px] uppercase tracking-widest bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md">You</span>}
                                            </p>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">
                                                {r.department} &bull; Year {r.year}
                                            </p>
                                        </div>
                                        <div className="mt-3 md:mt-0 md:text-right">
                                            <div className="inline-block font-bold text-gray-700 bg-white px-5 py-2 rounded-lg border border-gray-200 shadow-sm font-heading text-xl tracking-wide">
                                                <CountUp start={0} end={Number(r.total_points) || 0} duration={2} separator="," /> <span className="text-xs text-gray-400 tracking-normal font-body">PTS</span>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </LayoutGroup>
                    </div>
                </GlassCard>
            )}
        </motion.div>
    );
};

export default Leaderboard;
