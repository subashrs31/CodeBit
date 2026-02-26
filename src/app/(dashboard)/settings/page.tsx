"use client";

import { motion } from "framer-motion";
import { Settings as SettingsIcon, Moon, Bell, Globe, Shield, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
};

export default function SettingsPage() {
    const [theme, setTheme] = useState("dark");
    const [notifications, setNotifications] = useState(true);
    const [language, setLanguage] = useState("javascript");

    const settingGroups = [
        {
            title: "Appearance",
            icon: Palette,
            settings: [
                {
                    label: "Theme",
                    description: "Choose your preferred color scheme",
                    component: (
                        <div className="flex gap-2">
                            {["dark", "midnight", "contrast"].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setTheme(t)}
                                    className={cn(
                                        "px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all border",
                                        theme === t
                                            ? "bg-teal-neon/10 text-teal-neon border-teal-neon/20"
                                            : "bg-white/5 text-slate-500 border-white/10 hover:border-white/20"
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    ),
                },
                {
                    label: "Dark Mode",
                    description: "Always use dark mode for the interface",
                    component: (
                        <div className="flex items-center gap-2">
                            <Moon className="w-4 h-4 text-teal-neon" />
                            <span className="text-xs text-teal-neon font-medium">Always On</span>
                        </div>
                    ),
                },
            ],
        },
        {
            title: "Coding Preferences",
            icon: Globe,
            settings: [
                {
                    label: "Default Language",
                    description: "Your preferred programming language for the code editor",
                    component: (
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-teal-neon/50 appearance-none"
                        >
                            <option value="javascript" className="bg-obsidian">JavaScript</option>
                            <option value="python" className="bg-obsidian">Python</option>
                            <option value="java" className="bg-obsidian">Java</option>
                            <option value="typescript" className="bg-obsidian">TypeScript</option>
                            <option value="cpp" className="bg-obsidian">C++</option>
                        </select>
                    ),
                },
            ],
        },
        {
            title: "Notifications",
            icon: Bell,
            settings: [
                {
                    label: "Push Notifications",
                    description: "Receive notifications about new problems and updates",
                    component: (
                        <button
                            onClick={() => setNotifications(!notifications)}
                            className={cn(
                                "w-11 h-6 rounded-full transition-all relative",
                                notifications ? "bg-teal-neon" : "bg-white/10"
                            )}
                        >
                            <div
                                className={cn(
                                    "w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-all",
                                    notifications ? "left-[22px]" : "left-0.5"
                                )}
                            />
                        </button>
                    ),
                },
            ],
        },
        {
            title: "Privacy & Security",
            icon: Shield,
            settings: [
                {
                    label: "Profile Visibility",
                    description: "Control who can see your profile and solutions",
                    component: (
                        <span className="px-3 py-1.5 bg-green-400/10 text-green-400 text-xs font-medium rounded-lg">
                            Public
                        </span>
                    ),
                },
            ],
        },
    ];

    return (
        <motion.div
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.06 }}
            className="space-y-8 max-w-2xl"
        >
            {/* Header */}
            <motion.div variants={fadeUp} className="space-y-2">
                <h1 className="text-3xl font-outfit font-bold text-white flex items-center gap-3">
                    <SettingsIcon className="w-7 h-7 text-slate-400" />
                    Settings
                </h1>
                <p className="text-slate-400 text-sm">Customize your CodeByte experience</p>
            </motion.div>

            {/* Settings Groups */}
            {settingGroups.map((group) => (
                <motion.div key={group.title} variants={fadeUp} className="glass rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
                        <group.icon className="w-4 h-4 text-slate-500" />
                        <h2 className="text-sm font-bold text-white">{group.title}</h2>
                    </div>
                    <div className="divide-y divide-white/5">
                        {group.settings.map((setting) => (
                            <div key={setting.label} className="px-6 py-4 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-white">{setting.label}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{setting.description}</p>
                                </div>
                                {setting.component}
                            </div>
                        ))}
                    </div>
                </motion.div>
            ))}
        </motion.div>
    );
}
