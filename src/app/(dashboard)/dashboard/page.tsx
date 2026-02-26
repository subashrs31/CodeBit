"use client";

import { motion } from "framer-motion";
import { Zap, Code2, Trophy, Target, TrendingUp, Calendar } from "lucide-react";
import { useUser } from "@/hooks/useUser";
import PageTransition from "@/components/layout/PageTransition";

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

const stats = [
    { label: "Problems Solved", value: "0", icon: Code2, color: "text-teal-neon", bg: "bg-teal-neon/10" },
    { label: "Current Streak", value: "0 days", icon: Zap, color: "text-yellow-400", bg: "bg-yellow-400/10" },
    { label: "Rank", value: "—", icon: Trophy, color: "text-violet-electric", bg: "bg-violet-electric/10" },
    { label: "Accuracy", value: "—", icon: Target, color: "text-green-400", bg: "bg-green-400/10" },
];

export default function DashboardPage() {
    const { user } = useUser();

    return (
        <PageTransition>
            <motion.div
                initial="initial"
                animate="animate"
                transition={{ staggerChildren: 0.08 }}
                className="space-y-8"
            >
                {/* Welcome */}
                <motion.div variants={fadeUp} className="space-y-2">
                    <h1 className="text-3xl font-outfit font-bold text-white">
                        Welcome back
                        {user?.user_metadata?.name && (
                            <span className="text-gradient">, {user.user_metadata.name}</span>
                        )}
                    </h1>
                    <p className="text-slate-400">Track your progress and continue learning.</p>
                </motion.div>

                {/* Stats Grid */}
                <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="glass p-5 rounded-2xl space-y-3 group hover:border-white/20 transition-all"
                        >
                            <div className="flex items-center justify-between">
                                <div className={`p-2.5 ${stat.bg} rounded-xl`}>
                                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                                </div>
                                <TrendingUp className="w-4 h-4 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-white">{stat.value}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                            </div>
                        </div>
                    ))}
                </motion.div>

                {/* Quick Actions */}
                <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="glass p-6 rounded-2xl space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-teal-neon/10 rounded-xl">
                                <Calendar className="w-5 h-5 text-teal-neon" />
                            </div>
                            <h3 className="font-bold text-white">Problem of the Day</h3>
                        </div>
                        <p className="text-slate-400 text-sm">Targeted daily practice. Coming soon!</p>
                        <div className="h-24 bg-white/5 rounded-xl flex items-center justify-center border border-dashed border-white/10">
                            <p className="text-xs text-slate-600 italic">Daily challenges will synchronize here</p>
                        </div>
                    </div>

                    <div className="glass p-6 rounded-2xl space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-violet-electric/10 rounded-xl">
                                <TrendingUp className="w-5 h-5 text-violet-electric" />
                            </div>
                            <h3 className="font-bold text-white">Recent Activity</h3>
                        </div>
                        <p className="text-slate-400 text-sm">Quick access to your latest code solutions.</p>
                        <div className="space-y-2">
                            {[1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="h-10 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between px-4 animate-pulse"
                                    style={{ animationDelay: `${i * 200}ms` }}
                                >
                                    <div className="h-2 w-24 bg-white/10 rounded" />
                                    <div className="h-2 w-12 bg-white/10 rounded" />
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </PageTransition>
    );
}
