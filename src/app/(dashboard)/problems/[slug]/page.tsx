"use client";

import { motion } from "framer-motion";
import {
    ArrowLeft,
    Eye,
    Lightbulb,
    Code2,
    Tag,
    Building2,
    ChevronDown,
    ChevronUp,
    Loader2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, use } from "react";
import { getDifficultyColor } from "@/lib/helpers";

type Problem = {
    id: string;
    title: string;
    slug: string;
    difficulty: string;
    description: string;
    constraints: string | null;
    hints: string | null;
    boilerplate: Record<string, string> | null;
    testCases: { input: string; expectedOutput: string; isHidden: boolean }[] | null;
    category: { name: string; slug: string } | null;
    tags: { tag: { id: string; name: string } }[];
    companyTags: string[];
    viewCount: number;
    _count: { solutions: number };
};

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function ProblemDetailPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = use(params);
    const [problem, setProblem] = useState<Problem | null>(null);
    const [loading, setLoading] = useState(true);
    const [showHints, setShowHints] = useState(false);

    useEffect(() => {
        async function fetchProblem() {
            try {
                const res = await fetch(`/api/problems/${slug}`);
                if (res.ok) {
                    setProblem(await res.json());
                }
            } catch {
                // ignore
            }
            setLoading(false);
        }
        fetchProblem();
    }, [slug]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-6 h-6 text-teal-neon animate-spin" />
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Code2 className="w-12 h-12 text-slate-700" />
                <h2 className="text-xl font-bold text-white">Problem not found</h2>
                <Link href="/problems" className="text-teal-neon text-sm hover:underline">
                    ← Back to Problems
                </Link>
            </div>
        );
    }

    const dc = getDifficultyColor(problem.difficulty);
    const visibleTests = problem.testCases?.filter((t) => !t.isHidden) || [];

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.06 }}
            className="max-w-4xl space-y-6"
        >
            {/* Back Link */}
            <motion.div variants={fadeUp}>
                <Link
                    href="/problems"
                    className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-teal-neon transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Problems
                </Link>
            </motion.div>

            {/* Title & Meta */}
            <motion.div variants={fadeUp} className="space-y-4">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                    <h1 className="text-2xl md:text-3xl font-outfit font-bold text-white">
                        {problem.title}
                    </h1>
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold ${dc.bg} ${dc.text} ${dc.border} border shrink-0`}>
                        {problem.difficulty}
                    </span>
                </div>

                <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500">
                    {problem.category && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/5 rounded-lg">
                            <Tag className="w-3 h-3" />
                            {problem.category.name}
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                        <Eye className="w-3 h-3" />
                        {problem.viewCount} views
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Code2 className="w-3 h-3" />
                        {problem._count.solutions} solutions
                    </span>
                </div>

                {/* Tags */}
                {(problem.tags.length > 0 || problem.companyTags.length > 0) && (
                    <div className="flex gap-2 flex-wrap">
                        {problem.tags.map((t) => (
                            <span key={t.tag.id} className="px-2.5 py-1 text-[11px] bg-violet-electric/10 text-violet-electric border border-violet-electric/20 rounded-lg font-medium">
                                {t.tag.name}
                            </span>
                        ))}
                        {problem.companyTags.map((c) => (
                            <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg font-medium">
                                <Building2 className="w-3 h-3" />
                                {c}
                            </span>
                        ))}
                    </div>
                )}
            </motion.div>

            {/* Description */}
            <motion.div variants={fadeUp} className="glass rounded-2xl p-6 md:p-8 space-y-6">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Description</h3>
                <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {problem.description}
                </div>
            </motion.div>

            {/* Constraints */}
            {problem.constraints && (
                <motion.div variants={fadeUp} className="glass rounded-2xl p-6 md:p-8 space-y-4">
                    <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Constraints</h3>
                    <div className="text-sm text-slate-400 whitespace-pre-wrap font-mono bg-white/5 p-4 rounded-xl">
                        {problem.constraints}
                    </div>
                </motion.div>
            )}

            {/* Examples / Test Cases */}
            {visibleTests.length > 0 && (
                <motion.div variants={fadeUp} className="glass rounded-2xl p-6 md:p-8 space-y-4">
                    <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Examples</h3>
                    <div className="space-y-4">
                        {visibleTests.map((tc, i) => (
                            <div key={i} className="bg-white/5 rounded-xl p-4 space-y-3">
                                <p className="text-xs font-semibold text-slate-400">Example {i + 1}</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-[10px] text-slate-600 uppercase mb-1">Input</p>
                                        <pre className="text-sm text-teal-neon font-mono bg-black/30 p-3 rounded-lg overflow-x-auto">
                                            {tc.input}
                                        </pre>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-600 uppercase mb-1">Output</p>
                                        <pre className="text-sm text-green-400 font-mono bg-black/30 p-3 rounded-lg overflow-x-auto">
                                            {tc.expectedOutput}
                                        </pre>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Hints (Collapsible) */}
            {problem.hints && (
                <motion.div variants={fadeUp} className="glass rounded-2xl overflow-hidden">
                    <button
                        onClick={() => setShowHints(!showHints)}
                        className="w-full flex items-center justify-between p-6 hover:bg-white/[0.02] transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-yellow-400/10 rounded-xl">
                                <Lightbulb className="w-4 h-4 text-yellow-400" />
                            </div>
                            <span className="text-sm font-semibold text-white">Hints</span>
                        </div>
                        {showHints ? (
                            <ChevronUp className="w-4 h-4 text-slate-500" />
                        ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                    </button>
                    {showHints && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="px-6 pb-6 text-sm text-slate-400 whitespace-pre-wrap"
                        >
                            {problem.hints}
                        </motion.div>
                    )}
                </motion.div>
            )}

            {/* Solve Button */}
            <motion.div variants={fadeUp} className="flex gap-4">
                <Link href={`/workbench?problem=${problem.slug}`} className="flex-1">
                    <button className="w-full py-3.5 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all text-sm">
                        Solve Problem →
                    </button>
                </Link>
            </motion.div>
        </motion.div>
    );
}
