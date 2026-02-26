"use client";

import { motion } from "framer-motion";
import { User, Mail, Save, Loader2, Camera, Shield } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUser } from "@/hooks/useUser";
import { updateProfile, uploadAvatar } from "@/lib/auth-actions";

const profileSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters").optional(),
    bio: z.string().max(300, "Bio must be 300 characters or less").optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function ProfilePage() {
    const { user } = useUser();
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [role, setRole] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<ProfileForm>({
        resolver: zodResolver(profileSchema),
    });

    useEffect(() => {
        if (user) {
            setValue("name", user.user_metadata?.name || "");
        }
    }, [user, setValue]);

    useEffect(() => {
        async function fetchRole() {
            try {
                const res = await fetch("/api/user/role");
                const data = await res.json();
                setRole(data.role);
            } catch {
                // ignore
            }
        }
        fetchRole();
    }, []);

    async function onSubmit(data: ProfileForm) {
        setSaving(true);
        setMessage(null);
        const result = await updateProfile(data);
        if (result?.error) {
            setMessage({ type: "error", text: result.error });
        } else {
            setMessage({ type: "success", text: "Profile updated successfully!" });
        }
        setSaving(false);
    }

    async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("avatar", file);

        const result = await uploadAvatar(formData);
        if (result?.error) {
            setMessage({ type: "error", text: result.error });
        } else if (result?.url) {
            setAvatarUrl(result.url);
            setMessage({ type: "success", text: "Avatar uploaded!" });
        }
        setUploading(false);
    }

    const roleBadgeColors: Record<string, string> = {
        USER: "bg-slate-500/20 text-slate-300",
        ADMIN: "bg-teal-neon/20 text-teal-neon",
        SUPER_ADMIN: "bg-violet-electric/20 text-violet-electric",
    };

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.08 }}
            className="max-w-2xl space-y-8"
        >
            <motion.div variants={fadeUp} className="space-y-2">
                <h1 className="text-3xl font-outfit font-bold text-white">Profile</h1>
                <p className="text-slate-400 text-sm">Manage your account details</p>
            </motion.div>

            <motion.div variants={fadeUp} className="glass rounded-2xl p-8 space-y-8">
                {/* Avatar Section */}
                <div className="flex items-center gap-6">
                    <div className="relative group">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-neon/20 to-violet-electric/20 flex items-center justify-center overflow-hidden border border-white/10">
                            {avatarUrl ? (
                                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-8 h-8 text-slate-500" />
                            )}
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="absolute -bottom-1 -right-1 p-1.5 bg-teal-neon rounded-lg text-obsidian hover:bg-teal-neon/80 transition-all"
                        >
                            {uploading ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                                <Camera className="w-3 h-3" />
                            )}
                        </button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                        />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">
                            {user?.user_metadata?.name || "User"}
                        </h3>
                        <p className="text-sm text-slate-400">{user?.email}</p>
                        {role && (
                            <span className={`inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-lg text-xs font-semibold ${roleBadgeColors[role] || roleBadgeColors.USER}`}>
                                <Shield className="w-3 h-3" />
                                {role.replace("_", " ")}
                            </span>
                        )}
                    </div>
                </div>

                {/* Messages */}
                {message && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`px-4 py-3 rounded-xl text-sm ${message.type === "success"
                                ? "bg-teal-neon/10 border border-teal-neon/20 text-teal-neon"
                                : "bg-red-500/10 border border-red-500/20 text-red-400"
                            }`}
                    >
                        {message.text}
                    </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Display Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="text"
                                {...register("name")}
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm"
                            />
                        </div>
                        {errors.name && <p className="text-red-400 text-xs">{errors.name.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="email"
                                value={user?.email || ""}
                                disabled
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 text-sm cursor-not-allowed"
                            />
                        </div>
                        <p className="text-xs text-slate-600">Email cannot be changed here.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bio</label>
                        <textarea
                            {...register("bio")}
                            rows={3}
                            placeholder="Tell us about yourself..."
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:border-teal-neon/50 focus:ring-1 focus:ring-teal-neon/20 transition-all text-sm resize-none"
                        />
                        {errors.bio && <p className="text-red-400 text-xs">{errors.bio.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        Save Changes
                    </button>
                </form>
            </motion.div>
        </motion.div>
    );
}
