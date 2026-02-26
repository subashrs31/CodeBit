"use client";

import { motion } from "framer-motion";
import { Terminal, Lock, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updatePassword } from "@/lib/auth-actions";

const schema = z
    .object({
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

type ResetForm = z.infer<typeof schema>;

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function ResetPasswordPage() {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetForm>({
        resolver: zodResolver(schema),
    });

    async function onSubmit(data: ResetForm) {
        setLoading(true);
        setError(null);
        const result = await updatePassword(data.password);
        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    }

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.08 }}
            className="space-y-8"
        >
            <motion.div variants={fadeUp} className="text-center space-y-3">
                <Link href="/" className="inline-flex items-center gap-2 group">
                    <div className="p-2 bg-teal-neon/10 rounded-lg group-hover:bg-teal-neon/20 transition-all">
                        <Terminal className="w-6 h-6 text-teal-neon" />
                    </div>
                    <span className="font-outfit font-bold text-xl tracking-tighter text-white">
                        CODE<span className="text-teal-neon">BYTE</span>
                    </span>
                </Link>
                <h1 className="text-3xl font-outfit font-bold text-white">New password</h1>
                <p className="text-slate-400 text-sm">Enter your new password below</p>
            </motion.div>

            <motion.div
                variants={fadeUp}
                className="glass rounded-2xl p-8 space-y-6 shadow-2xl shadow-black/20"
            >
                {error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
                    >
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">New Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="password"
                                {...register("password")}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm"
                            />
                        </div>
                        {errors.password && <p className="text-red-400 text-xs">{errors.password.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirm Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="password"
                                {...register("confirmPassword")}
                                placeholder="••••••••"
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm"
                            />
                        </div>
                        {errors.confirmPassword && (
                            <p className="text-red-400 text-xs">{errors.confirmPassword.message}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Update Password
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>
            </motion.div>
        </motion.div>
    );
}
