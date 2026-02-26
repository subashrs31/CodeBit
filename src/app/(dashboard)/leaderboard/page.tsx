"use client";

import { motion } from "framer-motion";
import { Trophy, Medal, Crown, User } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import LeaderboardSkeleton from "@/components/leaderboard/LeaderboardSkeleton";
import PageTransition from "@/components/layout/PageTransition";

type LeaderboardEntry = {
    id: string;
    name: string;
    avatarUrl: string | null;
    solved: number;
    easy: number;
    medium: number;
    hard: number;
    score: number;
};

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

const podiumColors = [
    { ring: "ring-yellow-400", bg: "bg-yellow-400/10", text: "text-yellow-400", icon: Crown },
    { ring: "ring-slate-300", bg: "bg-slate-300/10", text: "text-slate-300", icon: Medal },
    { ring: "ring-amber-600", bg: "bg-amber-600/10", text: "text-amber-600", icon: Medal },
];

export default function LeaderboardPage() {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/leaderboard")
            .then((r) => r.json())
            .then((data) => setEntries(Array.isArray(data) ? data : []))
            .catch(() => setEntries([]))
            .finally(() => setLoading(false));
    }, []);

    const top3 = entries.slice(0, 3);
    const rest = entries.slice(3);

    return (
        <PageTransition>
            <motion.div
                initial="initial"
                animate="animate"
                transition={{ staggerChildren: 0.06 }}
                className="space-y-8 max-w-3xl mx-auto"
            >
                {/* Header */}
                <motion.div variants={fadeUp} className="text-center space-y-2">
                    <h1 className="text-3xl font-outfit font-bold text-white flex items-center justify-center gap-3">
                        <Trophy className="w-8 h-8 text-yellow-400" />
                        Leader<span className="text-gradient">board</span>
                    </h1>
                    <p className="text-slate-400 text-sm">
                        Top performers ranked by weighted score
                    </p>
                </motion.div>

                {/* Podium (top 3) */}
                {top3.length > 0 && (
                    <motion.div variants={fadeUp} className="flex items-end justify-center gap-4 pt-4">
                        {[1, 0, 2].map((rankIdx) => {
                            const entry = top3[rankIdx];
                            if (!entry) return <div key={rankIdx} className="w-28" />;
                            const style = podiumColors[rankIdx];
                            const height = rankIdx === 0 ? "h-36" : rankIdx === 1 ? "h-28" : "h-24";
                            const Icon = style.icon;
                            return (
                                <motion.div
                                    key={entry.id}
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 + rankIdx * 0.1 }}
                                    className="flex flex-col items-center"
                                >
                                    <div className={`relative mb-3 w-14 h-14 rounded-full ${style.bg} ring-2 ${style.ring} flex items-center justify-center overflow-hidden`}>
                                        {entry.avatarUrl ? (
                                            <img src={entry.avatarUrl} alt={entry.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <User className={`w-6 h-6 ${style.text}`} />
                                        )}
                                        <div className="absolute -top-1 -right-1">
                                            <Icon className={`w-4 h-4 ${style.text}`} />
                                        </div>
                                    </div>
                                    <p className="text-sm font-bold text-white truncate max-w-[100px]">{entry.name}</p>
                                    <p className={`text-xs font-bold ${style.text}`}>{entry.score} pts</p>
                                    <div className={`${height} w-24 mt-2 glass rounded-t-xl flex flex-col items-center justify-center`}>
                                        <span className={`text-2xl font-bold ${style.text}`}>#{rankIdx + 1}</span>
                                        <span className="text-[10px] text-slate-500">{entry.solved} solved</span>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}

                {/* Rest of Leaderboard */}
                <motion.div variants={fadeUp} className="glass rounded-2xl overflow-hidden">
                    {loading ? (
                        <div className="p-6">
                            <LeaderboardSkeleton />
                        </div>
                    ) : rest.length === 0 && top3.length === 0 ? (
                        <div className="text-center py-16 space-y-2">
                            <Trophy className="w-8 h-8 text-slate-700 mx-auto" />
                            <p className="text-slate-500 text-sm">No entries yet</p>
                            <p className="text-slate-600 text-xs">Solve problems to appear on the leaderboard!</p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/5">
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Rank</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">User</th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-3">
                                        <span className="text-green-400">E</span>
                                    </th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-3">
                                        <span className="text-yellow-400">M</span>
                                    </th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-3">
                                        <span className="text-red-400">H</span>
                                    </th>
                                    <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rest.map((entry, i) => (
                                    <tr key={entry.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                        <td className="px-6 py-3 text-sm text-slate-500 font-mono">#{i + 4}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center overflow-hidden">
                                                    {entry.avatarUrl ? (
                                                        <img src={entry.avatarUrl} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User className="w-3.5 h-3.5 text-slate-500" />
                                                    )}
                                                </div>
                                                <span className="text-sm text-white font-medium">{entry.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-3 py-3 text-center text-xs text-green-400 font-mono">{entry.easy}</td>
                                        <td className="px-3 py-3 text-center text-xs text-yellow-400 font-mono">{entry.medium}</td>
                                        <td className="px-3 py-3 text-center text-xs text-red-400 font-mono">{entry.hard}</td>
                                        <td className="px-6 py-3 text-right">
                                            <span className="text-sm font-bold text-teal-neon">{entry.score}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </motion.div>
            </motion.div>
        </PageTransition>
    );
}
