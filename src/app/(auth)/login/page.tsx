"use client";

import { motion } from "framer-motion";
import { Terminal, Mail, Lock, Github, Sparkles, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginWithEmail, loginWithMagicLink, loginWithGitHub } from "@/lib/auth-actions";

const loginSchema = z.object({
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function LoginPage() {
    const [error, setError] = useState<string | null>(null);
    const [magicLinkSent, setMagicLinkSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [magicLoading, setMagicLoading] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const email = watch("email");

    async function onSubmit(data: LoginForm) {
        setLoading(true);
        setError(null);
        const result = await loginWithEmail(data);
        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    }

    async function handleMagicLink() {
        if (!email || !z.string().email().safeParse(email).success) {
            setError("Enter a valid email first");
            return;
        }
        setMagicLoading(true);
        setError(null);
        const result = await loginWithMagicLink(email);
        if (result?.error) {
            setError(result.error);
        } else {
            setMagicLinkSent(true);
        }
        setMagicLoading(false);
    }

    async function handleGitHub() {
        await loginWithGitHub();
    }

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.08 }}
            className="space-y-8"
        >
            {/* Header */}
            <motion.div variants={fadeUp} className="text-center space-y-3">
                <Link href="/" className="inline-flex items-center gap-2 group">
                    <div className="p-2 bg-teal-neon/10 rounded-lg group-hover:bg-teal-neon/20 transition-all">
                        <Terminal className="w-6 h-6 text-teal-neon" />
                    </div>
                    <span className="font-outfit font-bold text-xl tracking-tighter text-white">
                        CODE<span className="text-teal-neon">BYTE</span>
                    </span>
                </Link>
                <h1 className="text-3xl font-outfit font-bold text-white">Welcome back</h1>
                <p className="text-slate-400 text-sm">Sign in to continue your journey</p>
            </motion.div>

            {/* Card */}
            <motion.div
                variants={fadeUp}
                className="glass rounded-2xl p-8 space-y-6 shadow-2xl shadow-black/20"
            >
                {/* Error */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
                    >
                        {error}
                    </motion.div>
                )}

                {/* Magic Link Success */}
                {magicLinkSent && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-teal-neon/10 border border-teal-neon/20 text-teal-neon px-4 py-3 rounded-xl text-sm flex items-center gap-2"
                    >
                        <Sparkles className="w-4 h-4" />
                        Magic link sent! Check your email.
                    </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="email"
                                {...register("email")}
                                placeholder="you@example.com"
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm"
                            />
                        </div>
                        {errors.email && (
                            <p className="text-red-400 text-xs">{errors.email.message}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
                            <Link href="/forgot-password" className="text-xs text-teal-neon hover:text-teal-neon/80 transition-colors">
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="password"
                                {...register("password")}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm"
                            />
                        </div>
                        {errors.password && (
                            <p className="text-red-400 text-xs">{errors.password.message}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Sign In
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className="px-3 bg-[#101012] text-slate-500 uppercase tracking-wider">or continue with</span>
                    </div>
                </div>

                {/* Social / Magic Link */}
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={handleGitHub}
                        className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl text-white text-sm font-medium hover:bg-white/10 transition-all"
                    >
                        <Github className="w-4 h-4" />
                        GitHub
                    </button>
                    <button
                        onClick={handleMagicLink}
                        disabled={magicLoading}
                        className="flex items-center justify-center gap-2 py-3 bg-violet-electric/10 border border-violet-electric/20 rounded-xl text-violet-electric text-sm font-medium hover:bg-violet-electric/20 transition-all disabled:opacity-50"
                    >
                        {magicLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                        Magic Link
                    </button>
                </div>
            </motion.div>

            {/* Footer */}
            <motion.p variants={fadeUp} className="text-center text-sm text-slate-500">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="text-teal-neon hover:text-teal-neon/80 font-medium transition-colors">
                    Create one
                </Link>
            </motion.p>
        </motion.div>
    );
}
