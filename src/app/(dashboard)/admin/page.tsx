"use client";

import { motion } from "framer-motion";
import {
    Plus,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    Loader2,
    Search,
    ShieldCheck,
    Code2,
    Tag,
    FolderOpen,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { getDifficultyColor } from "@/lib/helpers";

type Problem = {
    id: string;
    title: string;
    slug: string;
    difficulty: string;
    isPublished: boolean;
    category: { name: string } | null;
    tags: { tag: { name: string } }[];
    _count: { solutions: number };
    viewCount: number;
};

type Category = { id: string; name: string; slug: string; _count: { problems: number } };
type TagItem = { id: string; name: string; slug: string; _count: { problems: number } };

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function AdminPage() {
    const [tab, setTab] = useState<"problems" | "categories" | "tags">("problems");
    const [problems, setProblems] = useState<Problem[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [tags, setTags] = useState<TagItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingProblem, setEditingProblem] = useState<Problem | null>(null);

    // Quick add states
    const [newCategoryName, setNewCategoryName] = useState("");
    const [newTagName, setNewTagName] = useState("");
    const [saving, setSaving] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [pRes, cRes, tRes] = await Promise.all([
                fetch("/api/problems?limit=100"),
                fetch("/api/categories"),
                fetch("/api/tags"),
            ]);
            const pData = await pRes.json();
            setProblems(pData.problems || []);
            setCategories(await cRes.json());
            setTags(await tRes.json());
        } catch {
            // ignore
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    async function togglePublish(slug: string, current: boolean) {
        await fetch(`/api/problems/${slug}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isPublished: !current }),
        });
        fetchData();
    }

    async function deleteProblem(slug: string) {
        if (!confirm("Are you sure you want to delete this problem?")) return;
        await fetch(`/api/problems/${slug}`, { method: "DELETE" });
        fetchData();
    }

    async function createCategory() {
        if (!newCategoryName.trim()) return;
        setSaving(true);
        await fetch("/api/categories", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: newCategoryName,
                slug: newCategoryName.toLowerCase().replace(/\s+/g, "-"),
            }),
        });
        setNewCategoryName("");
        setSaving(false);
        fetchData();
    }

    async function createTag() {
        if (!newTagName.trim()) return;
        setSaving(true);
        await fetch("/api/tags", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: newTagName,
                slug: newTagName.toLowerCase().replace(/\s+/g, "-"),
            }),
        });
        setNewTagName("");
        setSaving(false);
        fetchData();
    }

    const filteredProblems = problems.filter((p) =>
        p.title.toLowerCase().includes(search.toLowerCase())
    );

    const tabs = [
        { id: "problems" as const, label: "Problems", icon: Code2, count: problems.length },
        { id: "categories" as const, label: "Categories", icon: FolderOpen, count: categories.length },
        { id: "tags" as const, label: "Tags", icon: Tag, count: tags.length },
    ];

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.06 }}
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeUp} className="flex items-center justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-violet-electric/10 rounded-xl">
                            <ShieldCheck className="w-5 h-5 text-violet-electric" />
                        </div>
                        <h1 className="text-3xl font-outfit font-bold text-white">
                            Admin <span className="text-gradient">Panel</span>
                        </h1>
                    </div>
                    <p className="text-slate-400 text-sm pl-12">Manage problems, categories, and tags</p>
                </div>
                {tab === "problems" && (
                    <button
                        onClick={() => {
                            setEditingProblem(null);
                            setShowForm(!showForm);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all text-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Add Problem
                    </button>
                )}
            </motion.div>

            {/* Tabs */}
            <motion.div variants={fadeUp} className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/10 w-fit">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            tab === t.id
                                ? "bg-white/10 text-white"
                                : "text-slate-500 hover:text-white"
                        )}
                    >
                        <t.icon className="w-4 h-4" />
                        {t.label}
                        <span className="ml-1 px-1.5 py-0.5 bg-white/10 rounded-md text-[10px]">
                            {t.count}
                        </span>
                    </button>
                ))}
            </motion.div>

            {/* Problem Form */}
            {showForm && tab === "problems" && (
                <ProblemForm
                    problem={editingProblem}
                    categories={categories}
                    tags={tags}
                    onClose={() => {
                        setShowForm(false);
                        setEditingProblem(null);
                    }}
                    onSaved={() => {
                        setShowForm(false);
                        setEditingProblem(null);
                        fetchData();
                    }}
                />
            )}

            {/* Problems Tab */}
            {tab === "problems" && (
                <motion.div variants={fadeUp} className="space-y-4">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search problems..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-teal-neon/50"
                        />
                    </div>

                    <div className="glass rounded-2xl overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/5">
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Title</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4">Difficulty</th>
                                    <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4 hidden md:table-cell">Category</th>
                                    <th className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-4">Status</th>
                                    <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-6 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-16">
                                            <Loader2 className="w-6 h-6 text-teal-neon animate-spin mx-auto" />
                                        </td>
                                    </tr>
                                ) : filteredProblems.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-16 text-slate-500 text-sm">
                                            No problems yet. Click &quot;Add Problem&quot; to create one.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredProblems.map((p) => {
                                        const dc = getDifficultyColor(p.difficulty);
                                        return (
                                            <tr key={p.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-medium text-white">{p.title}</p>
                                                    <p className="text-xs text-slate-600 mt-0.5">/{p.slug}</p>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${dc.bg} ${dc.text}`}>
                                                        {p.difficulty}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 hidden md:table-cell text-xs text-slate-500">
                                                    {p.category?.name || "—"}
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <button
                                                        onClick={() => togglePublish(p.slug, p.isPublished)}
                                                        className={cn(
                                                            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all",
                                                            p.isPublished
                                                                ? "bg-green-400/10 text-green-400"
                                                                : "bg-slate-400/10 text-slate-500"
                                                        )}
                                                    >
                                                        {p.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                                        {p.isPublished ? "Published" : "Draft"}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingProblem(p);
                                                                setShowForm(true);
                                                            }}
                                                            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-neon hover:bg-white/5 transition-all"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteProblem(p.slug)}
                                                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition-all"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* Categories Tab */}
            {tab === "categories" && (
                <motion.div variants={fadeUp} className="space-y-4">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="New category name..."
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && createCategory()}
                            className="flex-1 max-w-sm px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-teal-neon/50"
                        />
                        <button
                            onClick={createCategory}
                            disabled={saving}
                            className="px-4 py-2 bg-teal-neon text-obsidian font-bold rounded-xl text-sm disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
                        </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {categories.map((c) => (
                            <div key={c.id} className="glass p-4 rounded-xl flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-white">{c.name}</p>
                                    <p className="text-xs text-slate-600">/{c.slug}</p>
                                </div>
                                <span className="px-2 py-1 bg-white/5 rounded-lg text-xs text-slate-400">
                                    {c._count.problems} problems
                                </span>
                            </div>
                        ))}
                        {categories.length === 0 && !loading && (
                            <p className="text-slate-500 text-sm col-span-full py-8 text-center">
                                No categories yet. Add one above.
                            </p>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Tags Tab */}
            {tab === "tags" && (
                <motion.div variants={fadeUp} className="space-y-4">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="New tag name..."
                            value={newTagName}
                            onChange={(e) => setNewTagName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && createTag()}
                            className="flex-1 max-w-sm px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 text-sm focus:outline-none focus:border-teal-neon/50"
                        />
                        <button
                            onClick={createTag}
                            disabled={saving}
                            className="px-4 py-2 bg-teal-neon text-obsidian font-bold rounded-xl text-sm disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {tags.map((t) => (
                            <span
                                key={t.id}
                                className="inline-flex items-center gap-2 px-3 py-1.5 glass rounded-xl text-sm"
                            >
                                <span className="text-white">{t.name}</span>
                                <span className="text-[10px] text-slate-500 bg-white/5 px-1.5 py-0.5 rounded-md">
                                    {t._count.problems}
                                </span>
                            </span>
                        ))}
                        {tags.length === 0 && !loading && (
                            <p className="text-slate-500 text-sm py-8">No tags yet. Add one above.</p>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}

/* ─── Problem Form Component ─── */

function ProblemForm({
    problem,
    categories,
    tags,
    onClose,
    onSaved,
}: {
    problem: Problem | null;
    categories: Category[];
    tags: TagItem[];
    onClose: () => void;
    onSaved: () => void;
}) {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [difficulty, setDifficulty] = useState("EASY");
    const [description, setDescription] = useState("");
    const [constraints, setConstraints] = useState("");
    const [hints, setHints] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [companyTags, setCompanyTags] = useState("");
    const [isPublished, setIsPublished] = useState(false);

    // Test cases
    const [testCases, setTestCases] = useState([
        { input: "", expectedOutput: "", isHidden: false },
    ]);

    // Boilerplate
    const [boilerplate, setBoilerplate] = useState({ javascript: "", python: "", java: "" });

    const isEdit = !!problem;

    useEffect(() => {
        if (problem) {
            setTitle(problem.title);
            setSlug(problem.slug);
            setDifficulty(problem.difficulty);
            // For edit, fetch full problem data
            fetch(`/api/problems/${problem.slug}`)
                .then((r) => r.json())
                .then((data) => {
                    setDescription(data.description || "");
                    setConstraints(data.constraints || "");
                    setHints(data.hints || "");
                    setCategoryId(data.categoryId || "");
                    setSelectedTags(data.tags?.map((t: { tag: { id: string } }) => t.tag.id) || []);
                    setCompanyTags(data.companyTags?.join(", ") || "");
                    setIsPublished(data.isPublished || false);
                    if (data.testCases) setTestCases(data.testCases);
                    if (data.boilerplate) setBoilerplate({ javascript: "", python: "", java: "", ...data.boilerplate });
                });
        }
    }, [problem]);

    // Auto-generate slug from title
    useEffect(() => {
        if (!isEdit) {
            setSlug(title.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-"));
        }
    }, [title, isEdit]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const body = {
            title,
            slug,
            difficulty,
            description,
            constraints: constraints || undefined,
            hints: hints || undefined,
            categoryId: categoryId || undefined,
            tagIds: selectedTags.length > 0 ? selectedTags : undefined,
            companyTags: companyTags ? companyTags.split(",").map((t) => t.trim()).filter(Boolean) : undefined,
            isPublished,
            testCases: testCases.filter((tc) => tc.input || tc.expectedOutput),
            boilerplate: Object.fromEntries(
                Object.entries(boilerplate).filter(([, v]) => v.trim())
            ) || undefined,
        };

        try {
            const url = isEdit ? `/api/problems/${problem.slug}` : "/api/problems";
            const method = isEdit ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to save");
            }

            onSaved();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save");
        }
        setSaving(false);
    }

    function addTestCase() {
        setTestCases([...testCases, { input: "", expectedOutput: "", isHidden: false }]);
    }

    function updateTestCase(index: number, field: string, value: string | boolean) {
        const updated = [...testCases];
        updated[index] = { ...updated[index], [field]: value };
        setTestCases(updated);
    }

    function removeTestCase(index: number) {
        setTestCases(testCases.filter((_, i) => i !== index));
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-6 md:p-8 space-y-6"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">
                    {isEdit ? "Edit Problem" : "Create Problem"}
                </h2>
                <button onClick={onClose} className="text-slate-500 hover:text-white text-sm">
                    Cancel
                </button>
            </div>

            {error && (
                <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title & Slug */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Title *</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-teal-neon/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Slug *</label>
                        <input
                            type="text"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            required
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-teal-neon/50"
                        />
                    </div>
                </div>

                {/* Difficulty & Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Difficulty *</label>
                        <div className="flex gap-2">
                            {["EASY", "MEDIUM", "HARD"].map((d) => {
                                const dc = getDifficultyColor(d);
                                return (
                                    <button
                                        key={d}
                                        type="button"
                                        onClick={() => setDifficulty(d)}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-xs font-semibold border transition-all",
                                            difficulty === d
                                                ? `${dc.bg} ${dc.text} ${dc.border}`
                                                : "bg-white/5 text-slate-500 border-white/10 hover:border-white/20"
                                        )}
                                    >
                                        {d}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-teal-neon/50 appearance-none"
                        >
                            <option value="" className="bg-obsidian">None</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id} className="bg-obsidian">
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description *</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows={8}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-teal-neon/50 resize-none font-mono"
                    />
                </div>

                {/* Constraints */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Constraints</label>
                    <textarea
                        value={constraints}
                        onChange={(e) => setConstraints(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-teal-neon/50 resize-none font-mono"
                    />
                </div>

                {/* Test Cases */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Test Cases</label>
                        <button
                            type="button"
                            onClick={addTestCase}
                            className="text-xs text-teal-neon hover:text-teal-neon/80 font-semibold"
                        >
                            + Add Test Case
                        </button>
                    </div>
                    {testCases.map((tc, i) => (
                        <div key={i} className="bg-white/5 rounded-xl p-4 space-y-3 relative">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500">Test Case {i + 1}</span>
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-1.5 text-xs text-slate-500 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={tc.isHidden}
                                            onChange={(e) => updateTestCase(i, "isHidden", e.target.checked)}
                                            className="rounded"
                                        />
                                        Hidden
                                    </label>
                                    {testCases.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeTestCase(i)}
                                            className="text-slate-600 hover:text-red-400"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[10px] text-slate-600 uppercase">Input</label>
                                    <textarea
                                        value={tc.input}
                                        onChange={(e) => updateTestCase(i, "input", e.target.value)}
                                        rows={2}
                                        className="w-full mt-1 px-3 py-2 bg-black/30 border border-white/5 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-teal-neon/50 resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-600 uppercase">Expected Output</label>
                                    <textarea
                                        value={tc.expectedOutput}
                                        onChange={(e) => updateTestCase(i, "expectedOutput", e.target.value)}
                                        rows={2}
                                        className="w-full mt-1 px-3 py-2 bg-black/30 border border-white/5 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-teal-neon/50 resize-none"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Hints */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Hints</label>
                    <textarea
                        value={hints}
                        onChange={(e) => setHints(e.target.value)}
                        rows={3}
                        placeholder="Separate hints with newlines..."
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-teal-neon/50 resize-none"
                    />
                </div>

                {/* Boilerplate Code */}
                <div className="space-y-4">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Boilerplate Code</label>
                    {(["javascript", "python", "java"] as const).map((lang) => (
                        <div key={lang} className="space-y-1">
                            <label className="text-[10px] text-slate-600 uppercase">{lang}</label>
                            <textarea
                                value={boilerplate[lang]}
                                onChange={(e) => setBoilerplate({ ...boilerplate, [lang]: e.target.value })}
                                rows={4}
                                placeholder={`// ${lang} boilerplate`}
                                className="w-full px-4 py-3 bg-black/30 border border-white/5 rounded-lg text-sm text-white font-mono focus:outline-none focus:border-teal-neon/50 resize-none"
                            />
                        </div>
                    ))}
                </div>

                {/* Tags & Company Tags */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tags</label>
                        <div className="flex flex-wrap gap-2">
                            {tags.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() =>
                                        setSelectedTags(
                                            selectedTags.includes(t.id)
                                                ? selectedTags.filter((id) => id !== t.id)
                                                : [...selectedTags, t.id]
                                        )
                                    }
                                    className={cn(
                                        "px-2.5 py-1 rounded-lg text-xs font-medium transition-all border",
                                        selectedTags.includes(t.id)
                                            ? "bg-violet-electric/20 text-violet-electric border-violet-electric/30"
                                            : "bg-white/5 text-slate-500 border-white/10 hover:border-white/20"
                                    )}
                                >
                                    {t.name}
                                </button>
                            ))}
                            {tags.length === 0 && (
                                <p className="text-xs text-slate-600">No tags yet. Create some in the Tags tab.</p>
                            )}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company Tags</label>
                        <input
                            type="text"
                            value={companyTags}
                            onChange={(e) => setCompanyTags(e.target.value)}
                            placeholder="Google, Meta, Amazon..."
                            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-teal-neon/50"
                        />
                    </div>
                </div>

                {/* Publish Toggle */}
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isPublished}
                            onChange={(e) => setIsPublished(e.target.checked)}
                            className="rounded"
                        />
                        <span className="text-sm text-slate-400">Publish immediately</span>
                    </label>
                </div>

                {/* Submit */}
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all text-sm disabled:opacity-50"
                    >
                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                        {isEdit ? "Update Problem" : "Create Problem"}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 glass rounded-xl text-slate-400 font-medium text-sm hover:text-white transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </motion.div>
    );
}
