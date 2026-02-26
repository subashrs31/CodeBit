"use client";

import { useUser } from "@/hooks/useUser";
import { useEffect, useState } from "react";

interface SuperAdminGuardProps {
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export default function SuperAdminGuard({ children, fallback }: SuperAdminGuardProps) {
    const { user, loading } = useUser();
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        async function checkRole() {
            if (!user) {
                setChecking(false);
                return;
            }
            try {
                const res = await fetch("/api/user/role");
                const data = await res.json();
                setIsSuperAdmin(data.role === "SUPER_ADMIN");
            } catch {
                setIsSuperAdmin(false);
            }
            setChecking(false);
        }
        if (!loading) checkRole();
    }, [user, loading]);

    if (loading || checking) {
        return (
            <div className="flex items-center justify-center min-h-[200px]">
                <div className="w-6 h-6 border-2 border-violet-electric/30 border-t-violet-electric rounded-full animate-spin" />
            </div>
        );
    }

    if (!isSuperAdmin) {
        return fallback || (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="glass p-8 rounded-2xl text-center space-y-3">
                    <h2 className="text-2xl font-outfit font-bold text-white">Super Admin Only</h2>
                    <p className="text-slate-400">This area requires super admin privileges.</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
