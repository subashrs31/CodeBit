"use client";

import { motion } from "framer-motion";
import { ChevronRight, Zap, Shield, Sparkles, BrainCircuit } from "lucide-react";
import Link from "next/link";

const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" },
};

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1,
        },
    },
};

export default function Home() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-6 overflow-hidden">
            {/* Hero Section */}
            <motion.div
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="max-w-4xl text-center space-y-8"
            >
                <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-neon/10 border border-teal-neon/20 text-teal-neon text-xs font-bold tracking-widest uppercase">
                    <Sparkles className="w-3 h-3" />
                    The Intelligence of DSA
                </motion.div>

                <motion.h1
                    variants={fadeIn}
                    className="text-5xl md:text-7xl font-outfit font-extrabold tracking-tight text-white leading-tight"
                >
                    Master the <span className="text-gradient">Algorithms</span> <br />
                    of the Future.
                </motion.h1>

                <motion.p
                    variants={fadeIn}
                    className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-medium"
                >
                    CodeByte is the ultimate battlefield for mastering Data Structures and Algorithms.
                    Powered by AI hints and a production-grade execution engine.
                </motion.p>

                <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link href="/problems">
                        <button className="group relative px-8 py-4 bg-teal-neon text-obsidian font-bold rounded-2xl shadow-xl shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all flex items-center gap-2">
                            Get Started for Free
                            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </Link>
                    <button className="px-8 py-4 glass text-white font-bold rounded-2xl hover:bg-white/5 transition-all">
                        View Sample Problems
                    </button>
                </motion.div>
            </motion.div>

            {/* Feature Grid */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 max-w-6xl w-full"
            >
                <div className="glass p-8 rounded-3xl space-y-4 group hover:border-teal-neon/30 transition-all">
                    <div className="p-3 bg-teal-neon/10 rounded-2xl w-fit group-hover:bg-teal-neon/20 transition-all">
                        <Zap className="w-6 h-6 text-teal-neon" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Instant Execution</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Run your code in milliseconds across 20+ languages with our high-performance Piston engine.
                    </p>
                </div>

                <div className="glass p-8 rounded-3xl space-y-4 group hover:border-violet-electric/30 transition-all">
                    <div className="p-3 bg-violet-electric/10 rounded-2xl w-fit group-hover:bg-violet-electric/20 transition-all">
                        <BrainCircuit className="w-6 h-6 text-violet-electric" />
                    </div>
                    <h3 className="text-xl font-bold text-white">AI-Powered Hints</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Never get stuck again. Gemini-powered contextual hints guide you to the optimal solution.
                    </p>
                </div>

                <div className="glass p-8 rounded-3xl space-y-4 group hover:border-white/30 transition-all">
                    <div className="p-3 bg-white/5 rounded-2xl w-fit group-hover:bg-white/10 transition-all">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Always Free</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        CodeByte is committed to being free. We leverage the best free-tier cloud resources for you.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
