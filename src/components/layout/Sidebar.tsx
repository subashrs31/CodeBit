"use client";

import { motion } from "framer-motion";
import {
    Code2,
    LayoutDashboard,
    User,
    Settings,
    BookOpen,
    Trophy,
    ChevronLeft,
    ChevronRight,
    ShieldCheck,
    Terminal,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Problems", icon: Code2, href: "/problems" },
    { name: "Workbench", icon: Terminal, href: "/workbench" },
    { name: "Concepts", icon: BookOpen, href: "/concepts" },
    { name: "Leaderboard", icon: Trophy, href: "/leaderboard" },
    { name: "Profile", icon: User, href: "/profile" },
    { name: "Settings", icon: Settings, href: "/settings" },
];

const adminItems = [
    { name: "Admin Panel", icon: ShieldCheck, href: "/admin" },
];

interface SidebarProps {
    isAdmin?: boolean;
}

export default function Sidebar({ isAdmin = false }: SidebarProps) {
    const [collapsed, setCollapsed] = useState(false);
    const pathname = usePathname();

    const allItems = isAdmin ? [...navItems, ...adminItems] : navItems;

    return (
        <motion.aside
            animate={{ width: collapsed ? 72 : 240 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="fixed left-0 top-[80px] h-[calc(100vh-80px)] z-40 flex flex-col glass border-r border-white/5"
        >
            {/* Nav Items */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                {allItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                                isActive
                                    ? "bg-teal-neon/10 text-teal-neon"
                                    : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <item.icon
                                className={cn(
                                    "w-5 h-5 shrink-0 transition-colors",
                                    isActive ? "text-teal-neon" : "text-slate-500 group-hover:text-white"
                                )}
                            />
                            {!collapsed && (
                                <motion.span
                                    initial={false}
                                    animate={{ opacity: 1 }}
                                    className="truncate"
                                >
                                    {item.name}
                                </motion.span>
                            )}
                            {isActive && (
                                <div className="absolute left-0 w-0.5 h-6 bg-teal-neon rounded-r-full" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <div className="p-3 border-t border-white/5">
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="w-full flex items-center justify-center py-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                >
                    {collapsed ? (
                        <ChevronRight className="w-5 h-5" />
                    ) : (
                        <ChevronLeft className="w-5 h-5" />
                    )}
                </button>
            </div>
        </motion.aside>
    );
}
