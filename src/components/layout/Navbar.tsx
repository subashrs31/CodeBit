"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Code2, Cpu, BarChart3, Menu, X, User, LogOut, Settings, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useUser } from "@/hooks/useUser";
import { signOut } from "@/lib/auth-actions";

const navItems = [
    { name: "Explore", icon: Code2, href: "/problems" },
    { name: "Execute", icon: Cpu, href: "/workbench" },
    { name: "Analyze", icon: BarChart3, href: "/dashboard" },
];

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const { user, loading } = useUser();
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    return (
        <nav className="fixed top-0 w-full z-50 px-4 py-4 sm:px-8">
            <div className="max-w-7xl mx-auto flex items-center justify-between glass px-6 py-3 rounded-2xl border-white/5 shadow-2xl">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="p-2 bg-teal-neon/10 rounded-lg group-hover:bg-teal-neon/20 transition-all">
                        <Terminal className="w-6 h-6 text-teal-neon animate-pulse" />
                    </div>
                    <span className="font-outfit font-bold text-xl tracking-tighter text-white">
                        CODE<span className="text-teal-neon">BYTE</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            className="group flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                        >
                            <item.icon className="w-4 h-4 group-hover:text-teal-neon transition-colors" />
                            <span>{item.name}</span>
                        </Link>
                    ))}

                    {/* Auth Section */}
                    {loading ? (
                        <div className="w-8 h-8 rounded-full bg-white/5 animate-pulse" />
                    ) : user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl hover:bg-white/5 transition-all"
                            >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-neon/30 to-violet-electric/30 flex items-center justify-center text-xs font-bold text-white border border-white/10">
                                    {user.user_metadata?.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
                                </div>
                                <ChevronDown className={cn("w-3 h-3 text-slate-400 transition-transform", dropdownOpen && "rotate-180")} />
                            </button>

                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-12 w-56 glass rounded-xl border-white/10 shadow-2xl overflow-hidden"
                                    >
                                        <div className="px-4 py-3 border-b border-white/5">
                                            <p className="text-sm font-medium text-white truncate">
                                                {user.user_metadata?.name || "User"}
                                            </p>
                                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                        </div>
                                        <div className="py-1">
                                            <Link
                                                href="/profile"
                                                onClick={() => setDropdownOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                                            >
                                                <User className="w-4 h-4" />
                                                Profile
                                            </Link>
                                            <Link
                                                href="/dashboard"
                                                onClick={() => setDropdownOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                                            >
                                                <BarChart3 className="w-4 h-4" />
                                                Dashboard
                                            </Link>
                                            <Link
                                                href="/settings"
                                                onClick={() => setDropdownOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                                            >
                                                <Settings className="w-4 h-4" />
                                                Settings
                                            </Link>
                                        </div>
                                        <div className="border-t border-white/5 py-1">
                                            <button
                                                onClick={async () => {
                                                    setDropdownOpen(false);
                                                    await signOut();
                                                }}
                                                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-all"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                Sign Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link href="/login">
                                <button className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">
                                    Sign In
                                </button>
                            </Link>
                            <Link href="/signup">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-5 py-2 bg-teal-neon text-obsidian font-bold text-sm rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all"
                                >
                                    Get Started
                                </motion.button>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute top-20 left-4 right-4 md:hidden glass p-6 rounded-2xl border-white/5"
                    >
                        <div className="flex flex-col gap-4">
                            {navItems.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className="flex items-center gap-3 text-lg font-medium text-slate-400 hover:text-white"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <item.icon className="w-5 h-5 text-teal-neon" />
                                    <span>{item.name}</span>
                                </Link>
                            ))}
                            {user ? (
                                <>
                                    <div className="border-t border-white/10 my-2" />
                                    <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-3 text-lg font-medium text-slate-400 hover:text-white">
                                        <User className="w-5 h-5 text-teal-neon" />
                                        Profile
                                    </Link>
                                    <button
                                        onClick={async () => { setIsOpen(false); await signOut(); }}
                                        className="flex items-center gap-3 text-lg font-medium text-red-400 hover:text-red-300"
                                    >
                                        <LogOut className="w-5 h-5" />
                                        Sign Out
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link href="/login" onClick={() => setIsOpen(false)}>
                                        <button className="w-full mt-2 py-3 glass text-white rounded-xl font-bold">
                                            Sign In
                                        </button>
                                    </Link>
                                    <Link href="/signup" onClick={() => setIsOpen(false)}>
                                        <button className="w-full bg-teal-neon text-obsidian py-3 rounded-xl font-bold">
                                            Get Started
                                        </button>
                                    </Link>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
