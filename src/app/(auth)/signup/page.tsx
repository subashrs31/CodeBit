"use client";

import { motion } from "framer-motion";
import { Terminal, Mail, Lock, User, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import zxcvbn from "zxcvbn";
import { signupWithEmail } from "@/lib/auth-actions";

const signupSchema = z
    .object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        email: z.string().email("Enter a valid email address"),
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

type SignupForm = z.infer<typeof signupSchema>;

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

const strengthColors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-lime-500", "bg-green-500"];
const strengthLabels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];

export default function SignupPage() {
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<SignupForm>({
        resolver: zodResolver(signupSchema),
    });

    const password = watch("password") || "";
    const strength = useMemo(() => zxcvbn(password), [password]);

    async function onSubmit(data: SignupForm) {
        setLoading(true);
        setError(null);
        setSuccess(null);

        const result = await signupWithEmail({
            email: data.email,
            password: data.password,
            name: data.name,
        });

        if (result?.error) {
            setError(result.error);
        } else if (result?.success) {
            setSuccess(result.success);
        }
        setLoading(false);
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
                <h1 className="text-3xl font-outfit font-bold text-white">Create your account</h1>
                <p className="text-slate-400 text-sm">Begin mastering algorithms today</p>
            </motion.div>

            {/* Card */}
            <motion.div
                variants={fadeUp}
                className="glass rounded-2xl p-8 space-y-6 shadow-2xl shadow-black/20"
            >
                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
                    >
                        {error}
                    </motion.div>
                )}

                {success && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-teal-neon/10 border border-teal-neon/20 text-teal-neon px-4 py-3 rounded-xl text-sm flex items-center gap-2"
                    >
                        <ShieldCheck className="w-4 h-4" />
                        {success}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* Name */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="text"
                                {...register("name")}
                                placeholder="John Doe"
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm"
                            />
                        </div>
                        {errors.name && <p className="text-red-400 text-xs">{errors.name.message}</p>}
                    </div>

                    {/* Email */}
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
                        {errors.email && <p className="text-red-400 text-xs">{errors.email.message}</p>}
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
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

                        {/* Password Strength Meter */}
                        {password.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                className="space-y-2"
                            >
                                <div className="flex gap-1">
                                    {[0, 1, 2, 3, 4].map((i) => (
                                        <div
                                            key={i}
                                            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength.score
                                                    ? strengthColors[strength.score]
                                                    : "bg-white/10"
                                                }`}
                                        />
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500">
                                    Strength: <span className={`${strength.score >= 3 ? "text-green-400" : strength.score >= 2 ? "text-yellow-400" : "text-red-400"}`}>
                                        {strengthLabels[strength.score]}
                                    </span>
                                </p>
                            </motion.div>
                        )}
                    </div>

                    {/* Confirm Password */}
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
                        className="w-full py-3 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Create Account
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>
                </form>
            </motion.div>

            {/* Footer */}
            <motion.p variants={fadeUp} className="text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link href="/login" className="text-teal-neon hover:text-teal-neon/80 font-medium transition-colors">
                    Sign in
                </Link>
            </motion.p>
        </motion.div>
    );
}
