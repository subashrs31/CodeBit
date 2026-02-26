"use client";

import { motion } from "framer-motion";
import { Search, Filter, Code2, Eye, ChevronLeft, ChevronRight, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { getDifficultyColor } from "@/lib/helpers";
import ProblemSkeleton from "@/components/problems/ProblemSkeleton";

type Problem = {
    id: string;
    title: string;
    slug: string;
    difficulty: string;
    category: { name: string; slug: string } | null;
    tags: { tag: { id: string; name: string; slug: string } }[];
    companyTags: string[];
    viewCount: number;
    _count: { solutions: number };
};

type Pagination = {
    page: number;
    limit: number;
    total: number;
    pages: number;
};

const difficulties = ["ALL", "EASY", "MEDIUM", "HARD"];

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function ProblemsPage() {
    const [problems, setProblems] = useState<Problem[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [difficulty, setDifficulty] = useState("ALL");
    const [page, setPage] = useState(1);

    const fetchProblems = useCallback(async () => {
        setLoading(true);
        const params = new URLSearchParams();
        params.set("page", page.toString());
        if (difficulty !== "ALL") params.set("difficulty", difficulty);
        if (search) params.set("search", search);

        try {
            const res = await fetch(`/api/problems?${params.toString()}`);
            const data = await res.json();
            setProblems(data.problems || []);
            setPagination(data.pagination || null);
        } catch {
            setProblems([]);
        }
        setLoading(false);
    }, [page, difficulty, search]);

    useEffect(() => {
        fetchProblems();
    }, [fetchProblems]);

    useEffect(() => {
        setPage(1);
    }, [difficulty, search]);

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.06 }}
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeUp} className="space-y-2">
                <h1 className="text-3xl font-outfit font-bold text-white">
                    Problem <span className="text-gradient">Library</span>
                </h1>
                <p className="text-slate-400 text-sm">
                    Master data structures & algorithms through hands-on practice
                </p>
            </motion.div>

            {/* Filters */}
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search problems..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 text-sm"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Difficulty Filter */}
                <div className="flex items-center gap-1 p-1 bg-white/5 rounded-xl border border-white/10">
                    <Filter className="w-4 h-4 text-slate-500 mx-2" />
                    {difficulties.map((d) => (
                        <button
                            key={d}
                            onClick={() => setDifficulty(d)}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                                difficulty === d
                                    ? "bg-white/10 text-white"
                                    : "text-slate-500 hover:text-white"
                            )}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Problems Table */}
            <motion.div variants={fadeUp} className="glass rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">
                                    Problem
                                </th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4">
                                    Difficulty
                                </th>
                                <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4 hidden md:table-cell">
                                    Category
                                </th>
                                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4 hidden sm:table-cell">
                                    Solutions
                                </th>
                                <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4 hidden sm:table-cell">
                                    Views
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 6 }).map((_, i) => (
                                    <tr key={`skeleton-${i}`}>
                                        <td colSpan={5} className="px-6 py-4">
                                            <ProblemSkeleton />
                                        </td>
                                    </tr>
                                ))
                            ) : problems.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-16 text-center">
                                        <Code2 className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                                        <p className="text-slate-500 text-sm">No problems found</p>
                                        <p className="text-slate-600 text-xs mt-1">
                                            Problems will appear here once an admin adds them.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                problems.map((problem, i) => {
                                    const dc = getDifficultyColor(problem.difficulty);
                                    return (
                                        <motion.tr
                                            key={problem.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: i * 0.03 }}
                                            className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors group"
                                        >
                                            <td className="px-6 py-4">
                                                <Link href={`/problems/${problem.slug}`} className="block">
                                                    <span className="font-medium text-white group-hover:text-teal-neon transition-colors text-sm">
                                                        {problem.title}
                                                    </span>
                                                    {problem.tags.length > 0 && (
                                                        <div className="flex gap-1 mt-1.5 flex-wrap">
                                                            {problem.tags.slice(0, 3).map((t) => (
                                                                <span
                                                                    key={t.tag.id}
                                                                    className="px-2 py-0.5 text-[10px] bg-white/5 text-slate-500 rounded-md"
                                                                >
                                                                    {t.tag.name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${dc.bg} ${dc.text} ${dc.border} border`}>
                                                    {problem.difficulty}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 hidden md:table-cell">
                                                <span className="text-xs text-slate-500">
                                                    {problem.category?.name || "—"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-center hidden sm:table-cell">
                                                <span className="text-xs text-slate-400">
                                                    {problem._count.solutions}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-center hidden sm:table-cell">
                                                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                                    <Eye className="w-3 h-3" />
                                                    {problem.viewCount}
                                                </span>
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                        <p className="text-xs text-slate-500">
                            Showing {(pagination.page - 1) * pagination.limit + 1}–
                            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(page - 1)}
                                disabled={page <= 1}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-xs text-slate-400">
                                {pagination.page} / {pagination.pages}
                            </span>
                            <button
                                onClick={() => setPage(page + 1)}
                                disabled={page >= pagination.pages}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
}
