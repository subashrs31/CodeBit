"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
    Play,
    RotateCcw,
    ChevronDown,
    Terminal,
    Loader2,
    CheckCircle2,
    XCircle,
    Clock,
    Code2,
    FileText,
    Lightbulb,
    Eye,
    ChevronUp,
    Rocket,
    Sparkles,
    BrainCircuit,
    MessageSquareText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getDifficultyColor } from "@/lib/helpers";

// Dynamic import for code editor (SSR incompatible)
const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center h-full bg-black/20">
            <Loader2 className="w-5 h-5 text-teal-neon animate-spin" />
        </div>
    ),
});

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
    category: { name: string } | null;
    tags: { tag: { name: string } }[];
};

type ExecutionResult = {
    output: string;
    error: string;
    exitCode: number;
    compileOutput: string;
    compileError: string;
};

const LANGUAGES = [
    { id: "javascript", name: "JavaScript", icon: "JS" },
    { id: "python", name: "Python", icon: "PY" },
    { id: "java", name: "Java", icon: "JV" },
    { id: "typescript", name: "TypeScript", icon: "TS" },
    { id: "cpp", name: "C++", icon: "C+" },
];

const DEFAULT_CODE: Record<string, string> = {
    javascript: '// Write your solution here\nconsole.log("Hello, CodeByte!");\n',
    python: '# Write your solution here\nprint("Hello, CodeByte!")\n',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, CodeByte!");\n    }\n}\n',
    typescript: '// Write your solution here\nconsole.log("Hello, CodeByte!");\n',
    cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, CodeByte!" << endl;\n    return 0;\n}\n',
};

function WorkbenchContent() {
    const searchParams = useSearchParams();
    const problemSlug = searchParams.get("problem");

    const [problem, setProblem] = useState<Problem | null>(null);
    const [language, setLanguage] = useState("javascript");
    const [code, setCode] = useState(DEFAULT_CODE.javascript);
    const [showLangMenu, setShowLangMenu] = useState(false);
    const [running, setRunning] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submissionResult, setSubmissionResult] = useState<{
        success: boolean;
        passedCases: number;
        failedCaseIdx: number;
    } | null>(null);
    const [result, setResult] = useState<ExecutionResult | null>(null);
    const [activeTab, setActiveTab] = useState<"description" | "ai" | "output">("description");
    const [aiLoading, setAiLoading] = useState(false);
    const [aiResult, setAiResult] = useState<string | null>(null);
    const [leftPanel, setLeftPanel] = useState(true);
    const [stdin, setStdin] = useState("");
    const [showHints, setShowHints] = useState(false);

    // Load problem
    useEffect(() => {
        if (!problemSlug) return;
        fetch(`/api/problems/${problemSlug}`)
            .then((r) => r.json())
            .then((data) => {
                setProblem(data);
                if (data.boilerplate?.[language]) {
                    setCode(data.boilerplate[language]);
                }
            })
            .catch(() => { });
    }, [problemSlug, language]);

    // Switch language
    const switchLanguage = useCallback(
        (lang: string) => {
            setLanguage(lang);
            if (problem?.boilerplate?.[lang]) {
                setCode(problem.boilerplate[lang]);
            } else {
                setCode(DEFAULT_CODE[lang] || DEFAULT_CODE.javascript);
            }
            setShowLangMenu(false);
        },
        [problem]
    );

    // Run code
    async function runCode() {
        setRunning(true);
        setResult(null);
        setActiveTab("output");

        try {
            const res = await fetch("/api/execute", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, language, stdin }),
            });
            const data = await res.json();
            setResult(data);
        } catch {
            setResult({
                output: "",
                error: "Failed to connect to execution service",
                exitCode: 1,
                compileOutput: "",
                compileError: "",
            });
        }
        setRunning(false);
    }

    // Submit code
    async function submitCode() {
        if (!problem || !problem.testCases) return;
        setSubmitting(true);
        setSubmissionResult(null);
        let passedCount = 0;
        let failedIdx = -1;

        try {
            const cases = problem.testCases;
            for (let i = 0; i < cases.length; i++) {
                const tc = cases[i];
                const res = await fetch("/api/execute", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ code, language, stdin: tc.input }),
                });
                const data = await res.json();
                const actual = data.output?.trim();
                const expected = tc.expectedOutput?.trim();

                if (actual === expected && data.exitCode === 0) {
                    passedCount++;
                } else {
                    failedIdx = i;
                    break;
                }
            }
            const isSuccess = passedCount === cases.length;

            await fetch("/api/solutions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ problemId: problem.id, code, language, passed: isSuccess }),
            });

            setSubmissionResult({ success: isSuccess, passedCases: passedCount, failedCaseIdx: failedIdx });
        } catch (error) {
            console.error("Submission failed:", error);
        } finally {
            setSubmitting(false);
        }
    }

    // Ask AI
    async function askAI(action: "hint" | "review") {
        if (!problem) return;
        setAiLoading(true);
        setAiResult(null);
        setActiveTab("ai");

        try {
            const res = await fetch("/api/ai", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action, problem, code, language }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setAiResult(data.text);
        } catch (err: any) {
            setAiResult(`Error: ${err.message || "Failed to get AI response"}`);
        } finally {
            setAiLoading(false);
        }
    }

    // Reset code
    function resetCode() {
        if (problem?.boilerplate?.[language]) {
            setCode(problem.boilerplate[language]);
        } else {
            setCode(DEFAULT_CODE[language] || DEFAULT_CODE.javascript);
        }
        setResult(null);
    }


    const currentLang = LANGUAGES.find((l) => l.id === language) || LANGUAGES[0];

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col relative">
            {/* Top Bar */}
            <div className="flex items-center justify-between px-4 py-2 glass border-b border-white/5">
                <div className="flex items-center gap-3">
                    {problem && (
                        <>
                            <span className="text-sm font-bold text-white truncate max-w-[200px] md:max-w-none">
                                {problem.title}
                            </span>
                            <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${getDifficultyColor(problem.difficulty).bg
                                    } ${getDifficultyColor(problem.difficulty).text}`}
                            >
                                {problem.difficulty}
                            </span>
                        </>
                    )}
                    {!problem && (
                        <span className="text-sm font-bold text-white flex items-center gap-2">
                            <Code2 className="w-4 h-4 text-teal-neon" />
                            Sandbox Mode
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {/* Language Selector */}
                    <div className="relative">
                        <button
                            onClick={() => setShowLangMenu(!showLangMenu)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white hover:border-white/20 transition-all"
                        >
                            <span className="text-[10px] font-bold text-teal-neon bg-teal-neon/10 px-1.5 py-0.5 rounded">
                                {currentLang.icon}
                            </span>
                            <span className="hidden sm:inline">{currentLang.name}</span>
                            <ChevronDown className="w-3 h-3 text-slate-500" />
                        </button>
                        {showLangMenu && (
                            <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute right-0 top-10 w-44 glass rounded-xl border-white/10 shadow-2xl z-50 py-1"
                            >
                                {LANGUAGES.map((l) => (
                                    <button
                                        key={l.id}
                                        onClick={() => switchLanguage(l.id)}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-4 py-2 text-sm transition-all",
                                            language === l.id
                                                ? "text-teal-neon bg-teal-neon/5"
                                                : "text-slate-400 hover:text-white hover:bg-white/5"
                                        )}
                                    >
                                        <span className="text-[10px] font-bold bg-white/10 px-1.5 py-0.5 rounded">
                                            {l.icon}
                                        </span>
                                        {l.name}
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </div>

                    {/* Reset */}
                    <button
                        onClick={resetCode}
                        className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                        title="Reset Code"
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>

                    {/* Run */}
                    <button
                        onClick={runCode}
                        disabled={running || submitting}
                        className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-white font-bold rounded-lg hover:border-white/20 transition-all text-sm disabled:opacity-60"
                    >
                        {running ? (
                            <Loader2 className="w-4 h-4 animate-spin text-teal-neon" />
                        ) : (
                            <Play className="w-4 h-4 text-teal-neon" />
                        )}
                        <span className="hidden sm:inline">Run</span>
                    </button>

                    {/* Submit */}
                    {problem && (
                        <button
                            onClick={submitCode}
                            disabled={running || submitting}
                            className="flex items-center gap-2 px-6 py-2 bg-teal-neon text-obsidian font-bold rounded-lg shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all text-sm disabled:opacity-60"
                        >
                            {submitting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Rocket className="w-4 h-4" />
                            )}
                            <span>Submit</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Submission Result Overlay */}
            {submissionResult && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        className="bg-obsidian border border-white/10 rounded-3xl p-10 max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.5)] border-t-teal-neon/20 space-y-8 text-center"
                    >
                        <div className="relative flex justify-center">
                            {submissionResult.success && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1.5, opacity: 0 }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                    className="absolute inset-0 bg-teal-neon/20 rounded-full"
                                />
                            )}
                            {submissionResult.success ? (
                                <div className="w-24 h-24 bg-teal-neon/10 rounded-full flex items-center justify-center ring-4 ring-teal-neon/20 relative z-10">
                                    <CheckCircle2 className="w-12 h-12 text-teal-neon" />
                                </div>
                            ) : (
                                <div className="w-24 h-24 bg-red-400/10 rounded-full flex items-center justify-center ring-4 ring-red-400/20 relative z-10">
                                    <XCircle className="w-12 h-12 text-red-400" />
                                </div>
                            )}
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-3xl font-outfit font-bold text-white tracking-tight">
                                {submissionResult.success ? (
                                    <span className="text-gradient">Accepted!</span>
                                ) : (
                                    "Wrong Answer"
                                )}
                            </h2>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                {submissionResult.success
                                    ? `Magnificent! You've successfully conquered all ${submissionResult.passedCases} test cases with elite precision.`
                                    : `Code execution halted. Failed on test case ${submissionResult.failedCaseIdx + 1}. Review your logic and try again.`}
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 pt-4">
                            {submissionResult.success ? (
                                <>
                                    <button
                                        onClick={() => (window.location.href = "/problems")}
                                        className="w-full py-3.5 bg-teal-neon text-obsidian font-bold rounded-xl text-sm shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Rocket className="w-4 h-4" />
                                        CONTINUE TO NEXT CHALLENGE
                                    </button>
                                    <button
                                        onClick={() => setSubmissionResult(null)}
                                        className="w-full py-3 text-slate-500 hover:text-white transition-all text-xs font-semibold"
                                    >
                                        RETURN TO WORKBENCH
                                    </button>
                                </>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setSubmissionResult(null)}
                                        className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-400 hover:text-white transition-all font-semibold"
                                    >
                                        CLOSE
                                    </button>
                                    <button
                                        onClick={() => setSubmissionResult(null)}
                                        className="px-4 py-3 bg-red-400/10 border border-red-400/20 text-red-400 font-bold rounded-xl text-sm hover:bg-red-400/20 transition-all"
                                    >
                                        RETRY LOGIC
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel — Problem Description */}
                {leftPanel && problem && (
                    <div className="w-[400px] min-w-[300px] border-r border-white/5 overflow-y-auto bg-black/20">
                        <div className="p-4 space-y-4">
                            {/* Problem Tabs */}
                            <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                                <button
                                    onClick={() => setActiveTab("description")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                                        activeTab === "description"
                                            ? "bg-white/10 text-white"
                                            : "text-slate-500 hover:text-white"
                                    )}
                                >
                                    <FileText className="w-3 h-3" />
                                    Description
                                </button>
                                <button
                                    onClick={() => setActiveTab("ai")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                                        activeTab === "ai"
                                            ? "bg-teal-neon/20 text-teal-neon"
                                            : "text-slate-500 hover:text-white"
                                    )}
                                >
                                    <BrainCircuit className="w-3 h-3" />
                                    AI Assistant
                                </button>
                                <button
                                    onClick={() => setActiveTab("output")}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                                        activeTab === "output"
                                            ? "bg-white/10 text-white"
                                            : "text-slate-500 hover:text-white"
                                    )}
                                >
                                    <Terminal className="w-3 h-3" />
                                    Output
                                    {result && (
                                        <span className={`w-1.5 h-1.5 rounded-full ${result.exitCode === 0 ? "bg-green-400" : "bg-red-400"}`} />
                                    )}
                                </button>
                            </div>

                            {/* Description Tab */}
                            {activeTab === "description" && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-outfit font-bold text-white tracking-tight">
                                            {problem.title}
                                        </h3>
                                        <button
                                            onClick={() => askAI("hint")}
                                            className="flex items-center gap-1.5 px-3 py-1 bg-teal-neon/10 border border-teal-neon/20 text-teal-neon rounded-full text-[10px] font-bold hover:bg-teal-neon/20 transition-all"
                                        >
                                            <Sparkles className="w-3 h-3" />
                                            ASK FOR HINT
                                        </button>
                                    </div>

                                    <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                                        {problem.description}
                                    </div>

                                    {problem.constraints && (
                                        <div className="space-y-2">
                                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Constraints</h4>
                                            <pre className="text-xs text-slate-500 font-mono bg-white/5 p-3 rounded-lg whitespace-pre-wrap">
                                                {problem.constraints}
                                            </pre>
                                        </div>
                                    )}

                                    {/* Test Cases */}
                                    {problem.testCases && (problem.testCases as any[]).filter((t) => !t.isHidden).length > 0 && (
                                        <div className="space-y-3">
                                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Examples</h4>
                                            {(problem.testCases as any[])
                                                .filter((t) => !t.isHidden)
                                                .map((tc, i) => (
                                                    <div key={i} className="bg-white/5 rounded-lg p-3 space-y-2">
                                                        <p className="text-[10px] font-semibold text-slate-500">Example {i + 1}</p>
                                                        <div className="space-y-1.5">
                                                            <div>
                                                                <span className="text-[10px] text-slate-600">Input:</span>
                                                                <pre className="text-xs text-teal-neon font-mono mt-0.5">{tc.input}</pre>
                                                            </div>
                                                            <div>
                                                                <span className="text-[10px] text-slate-600">Output:</span>
                                                                <pre className="text-xs text-green-400 font-mono mt-0.5">{tc.expectedOutput}</pre>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    )}

                                    {/* Hints */}
                                    {problem.hints && (
                                        <div>
                                            <button
                                                onClick={() => setShowHints(!showHints)}
                                                className="flex items-center gap-2 text-xs text-yellow-400 hover:text-yellow-300"
                                            >
                                                <Lightbulb className="w-3 h-3" />
                                                {showHints ? "Hide Hints" : "Show Hints"}
                                                {showHints ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                            </button>
                                            {showHints && (
                                                <p className="text-xs text-slate-500 mt-2 whitespace-pre-wrap border-l-2 border-yellow-400/20 pl-4 py-1 italic">
                                                    {problem.hints}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <button
                                        onClick={() => askAI("review")}
                                        className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2"
                                    >
                                        <MessageSquareText className="w-4 h-4 text-teal-neon" />
                                        GENERATE AI CODE REVIEW
                                    </button>
                                </div>
                            )}

                            {/* AI assistant Tab */}
                            {activeTab === "ai" && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2 text-teal-neon">
                                        <BrainCircuit className="w-5 h-5" />
                                        <h3 className="font-outfit font-bold tracking-tight">Gemini AI Coach</h3>
                                    </div>

                                    {aiLoading ? (
                                        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                                            <div className="relative">
                                                <div className="absolute inset-0 bg-teal-neon/20 blur-xl rounded-full animate-pulse" />
                                                <Loader2 className="w-10 h-10 text-teal-neon animate-spin relative" />
                                            </div>
                                            <p className="text-slate-400 text-xs font-mono animate-pulse">Consulting the synaptic lattice...</p>
                                        </div>
                                    ) : aiResult ? (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-teal-neon/5 border border-teal-neon/10 rounded-xl p-5"
                                        >
                                            <div className="prose prose-invert prose-sm max-w-none prose-p:text-slate-300 prose-strong:text-teal-neon prose-ul:list-disc prose-li:text-slate-400">
                                                {aiResult.split('\n').map((line, i) => (
                                                    <p key={i} className="mb-2 last:mb-0 leading-relaxed text-sm">
                                                        {line}
                                                    </p>
                                                ))}
                                            </div>
                                            <div className="mt-6 flex gap-3">
                                                <button
                                                    onClick={() => askAI("hint")}
                                                    className="flex-1 py-2 bg-teal-neon/10 border border-teal-neon/20 text-teal-neon text-[10px] font-bold rounded-lg hover:bg-teal-neon/20 transition-all"
                                                >
                                                    ANOTHER HINT
                                                </button>
                                                <button
                                                    onClick={() => askAI("review")}
                                                    className="flex-1 py-2 bg-white/5 border border-white/10 text-slate-400 text-[10px] font-bold rounded-lg hover:text-white transition-all"
                                                >
                                                    REFRESH REVIEW
                                                </button>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <div className="bg-white/5 rounded-xl p-6 text-center space-y-6">
                                            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto border border-white/10">
                                                <Sparkles className="w-8 h-8 text-slate-500" />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-bold mb-1">Stuck on the problem?</h4>
                                                <p className="text-slate-500 text-xs">Gemini can analyze your current approach and nudge you in the right direction.</p>
                                            </div>
                                            <div className="grid grid-cols-1 gap-2">
                                                <button
                                                    onClick={() => askAI("hint")}
                                                    className="py-2.5 bg-teal-neon text-obsidian font-bold text-xs rounded-lg shadow-lg shadow-teal-neon/20"
                                                >
                                                    Get a Strategic Hint
                                                </button>
                                                <button
                                                    onClick={() => askAI("review")}
                                                    className="py-2.5 bg-white/5 border border-white/10 text-white font-bold text-xs rounded-lg"
                                                >
                                                    Full Code Review
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Output Tab */}
                            {activeTab === "output" && (
                                <OutputPanel result={result} running={running} />
                            )}
                        </div>
                    </div>
                )}

                {/* Right Panel — Editor + Console */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Toggle left panel */}
                    {problem && (
                        <button
                            onClick={() => setLeftPanel(!leftPanel)}
                            className="absolute left-0 top-1/2 z-10 p-1 bg-white/5 border border-white/10 rounded-r-lg text-slate-500 hover:text-white transition-all"
                            style={{ marginTop: "40px" }}
                        >
                            <Eye className="w-3 h-3" />
                        </button>
                    )}

                    {/* Editor */}
                    <div className="flex-1 overflow-hidden">
                        <CodeEditor
                            value={code}
                            onChange={setCode}
                            language={language}
                        />
                    </div>

                    {/* Stdin + Bottom Console (when no left panel or no problem) */}
                    {(!problem || !leftPanel) && (
                        <div className="border-t border-white/5 bg-black/30">
                            {/* Stdin */}
                            <div className="px-4 py-2 border-b border-white/5">
                                <div className="flex items-center gap-2 mb-1">
                                    <Terminal className="w-3 h-3 text-slate-500" />
                                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Standard Input</span>
                                </div>
                                <textarea
                                    value={stdin}
                                    onChange={(e) => setStdin(e.target.value)}
                                    placeholder="Enter input for your program..."
                                    rows={2}
                                    className="w-full bg-transparent text-sm text-white font-mono placeholder:text-slate-700 focus:outline-none resize-none"
                                />
                            </div>

                            {/* Output */}
                            <div className="max-h-[200px] overflow-y-auto">
                                <OutputPanel result={result} running={running} />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── Output Panel ─── */
function OutputPanel({
    result,
    running,
}: {
    result: ExecutionResult | null;
    running: boolean;
}) {
    if (running) {
        return (
            <div className="flex items-center gap-3 p-4">
                <Loader2 className="w-4 h-4 text-teal-neon animate-spin" />
                <span className="text-sm text-slate-400">Executing...</span>
            </div>
        );
    }

    if (!result) {
        return (
            <div className="flex items-center gap-3 p-4 text-slate-600">
                <Terminal className="w-4 h-4" />
                <span className="text-sm">Run your code to see output here</span>
            </div>
        );
    }

    const hasError = result.exitCode !== 0;

    return (
        <div className="p-4 space-y-3">
            {/* Status */}
            <div className="flex items-center gap-2">
                {hasError ? (
                    <XCircle className="w-4 h-4 text-red-400" />
                ) : (
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                )}
                <span className={`text-xs font-semibold ${hasError ? "text-red-400" : "text-green-400"}`}>
                    {hasError ? "Error" : "Success"} (exit code: {result.exitCode})
                </span>
                <Clock className="w-3 h-3 text-slate-600 ml-auto" />
            </div>

            {/* Compile Error */}
            {result.compileError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    <p className="text-[10px] text-red-400 uppercase font-semibold mb-1">Compile Error</p>
                    <pre className="text-xs text-red-300 font-mono whitespace-pre-wrap">{result.compileError}</pre>
                </div>
            )}

            {/* Runtime Error */}
            {result.error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    <p className="text-[10px] text-red-400 uppercase font-semibold mb-1">Runtime Error</p>
                    <pre className="text-xs text-red-300 font-mono whitespace-pre-wrap">{result.error}</pre>
                </div>
            )}

            {/* Output */}
            {result.output && (
                <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-[10px] text-slate-500 uppercase font-semibold mb-1">Output</p>
                    <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">{result.output}</pre>
                </div>
            )}

            {/* No output */}
            {!result.output && !result.error && !result.compileError && (
                <p className="text-xs text-slate-600">Program finished with no output.</p>
            )}
        </div>
    );
}

/* ─── Main Export with Suspense ─── */
export default function WorkbenchPage() {
    return (
        <Suspense
            fallback={
                <div className="h-[calc(100vh-80px)] flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-teal-neon animate-spin" />
                </div>
            }
        >
            <WorkbenchContent />
        </Suspense>
    );
}
