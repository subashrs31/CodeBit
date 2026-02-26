"use client";

import { motion } from "framer-motion";
import {
    BookOpen,
    ChevronRight,
    Layers,
    Binary,
    GitBranch,
    Hash,
    TreePine,
    Network,
    BarChart3,
    Boxes,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const concepts = [
    {
        title: "Arrays & Hashing",
        description: "Master array manipulation, hash maps, and frequency counting patterns.",
        icon: Hash,
        color: "text-blue-400",
        bg: "bg-blue-400/10",
        problems: 12,
        topics: ["Two Pointers", "Prefix Sum", "Sliding Window"],
    },
    {
        title: "Binary Search",
        description: "Learn to efficiently search sorted data with logarithmic time complexity.",
        icon: Binary,
        color: "text-green-400",
        bg: "bg-green-400/10",
        problems: 8,
        topics: ["Search Space", "Bisect Left/Right", "Rotated Arrays"],
    },
    {
        title: "Linked Lists",
        description: "Pointer manipulation, reversal techniques, and cycle detection.",
        icon: GitBranch,
        color: "text-violet-400",
        bg: "bg-violet-400/10",
        problems: 10,
        topics: ["Singly Linked", "Doubly Linked", "Fast & Slow"],
    },
    {
        title: "Stacks & Queues",
        description: "LIFO/FIFO patterns, monotonic stacks, and bracket matching.",
        icon: Layers,
        color: "text-yellow-400",
        bg: "bg-yellow-400/10",
        problems: 7,
        topics: ["Monotonic Stack", "Queue", "Priority Queue"],
    },
    {
        title: "Trees",
        description: "Binary trees, BSTs, N-ary trees — traversals, construction, and properties.",
        icon: TreePine,
        color: "text-emerald-400",
        bg: "bg-emerald-400/10",
        problems: 15,
        topics: ["DFS", "BFS", "Level Order", "BST Operations"],
    },
    {
        title: "Graphs",
        description: "Explore DFS, BFS, topological sort, shortest paths, and union-find.",
        icon: Network,
        color: "text-pink-400",
        bg: "bg-pink-400/10",
        problems: 12,
        topics: ["DFS/BFS", "Dijkstra", "Union-Find", "Topological Sort"],
    },
    {
        title: "Dynamic Programming",
        description: "Break down complex problems into overlapping subproblems.",
        icon: BarChart3,
        color: "text-orange-400",
        bg: "bg-orange-400/10",
        problems: 18,
        topics: ["1D DP", "2D DP", "Knapsack", "LCS/LIS"],
    },
    {
        title: "Advanced Topics",
        description: "Tries, segment trees, bit manipulation, and math-based problems.",
        icon: Boxes,
        color: "text-teal-400",
        bg: "bg-teal-400/10",
        problems: 10,
        topics: ["Trie", "Bit Manipulation", "Math", "Greedy"],
    },
];

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function ConceptsPage() {
    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.06 }}
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeUp} className="space-y-2">
                <h1 className="text-3xl font-outfit font-bold text-white flex items-center gap-3">
                    <BookOpen className="w-8 h-8 text-violet-electric" />
                    Study <span className="text-gradient">Roadmap</span>
                </h1>
                <p className="text-slate-400 text-sm">
                    Structured learning paths from fundamentals to advanced techniques
                </p>
            </motion.div>

            {/* Concept Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {concepts.map((concept, i) => (
                    <motion.div
                        key={concept.title}
                        variants={fadeUp}
                        transition={{ delay: i * 0.05 }}
                    >
                        <Link
                            href={`/problems?category=${concept.title.toLowerCase().replace(/\s+/g, "-").replace(/&/g, "")}`}
                            className={cn(
                                "group glass rounded-2xl p-6 block transition-all",
                                "hover:border-white/10 hover:shadow-lg"
                            )}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${concept.bg} shrink-0`}>
                                    <concept.icon className={`w-5 h-5 ${concept.color}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-base font-bold text-white group-hover:text-teal-neon transition-colors">
                                            {concept.title}
                                        </h3>
                                        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-teal-neon transition-all group-hover:translate-x-1" />
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                                        {concept.description}
                                    </p>
                                    <div className="flex items-center gap-3 mt-3">
                                        <span className="text-[10px] text-slate-500 bg-white/5 px-2 py-1 rounded-md">
                                            {concept.problems} problems
                                        </span>
                                        <div className="flex gap-1 flex-wrap">
                                            {concept.topics.slice(0, 3).map((topic) => (
                                                <span
                                                    key={topic}
                                                    className={`text-[10px] ${concept.color} ${concept.bg} px-2 py-0.5 rounded-md`}
                                                >
                                                    {topic}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}
