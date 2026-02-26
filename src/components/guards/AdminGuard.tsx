"use client";

import { useUser } from "@/hooks/useUser";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface AdminGuardProps {
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export default function AdminGuard({ children, fallback }: AdminGuardProps) {
    const { user, loading } = useUser();
    const [isAdmin, setIsAdmin] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        async function checkRole() {
            if (!user) {
                setChecking(false);
                return;
            }
            try {
                const supabase = createClient();
                const res = await fetch("/api/user/role");
                const data = await res.json();
                setIsAdmin(data.role === "ADMIN" || data.role === "SUPER_ADMIN");
            } catch {
                setIsAdmin(false);
            }
            setChecking(false);
        }
        if (!loading) checkRole();
    }, [user, loading]);

    if (loading || checking) {
        return (
            <div className="flex items-center justify-center min-h-[200px]">
                <div className="w-6 h-6 border-2 border-teal-neon/30 border-t-teal-neon rounded-full animate-spin" />
            </div>
        );
    }

    if (!isAdmin) {
        return fallback || (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="glass p-8 rounded-2xl text-center space-y-3">
                    <h2 className="text-2xl font-outfit font-bold text-white">Access Denied</h2>
                    <p className="text-slate-400">You need admin privileges to access this area.</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
