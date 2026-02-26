"use client";

import Sidebar from "@/components/layout/Sidebar";
import { useUser } from "@/hooks/useUser";
import { useEffect, useState } from "react";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user } = useUser();
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        async function checkAdmin() {
            if (!user) return;
            try {
                const res = await fetch("/api/user/role");
                const data = await res.json();
                setIsAdmin(data.role === "ADMIN" || data.role === "SUPER_ADMIN");
            } catch {
                setIsAdmin(false);
            }
        }
        checkAdmin();
    }, [user]);

    return (
        <div className="flex min-h-screen">
            <Sidebar isAdmin={isAdmin} />
            <div className="flex-1 ml-[240px] transition-all duration-200">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    {children}
                </div>
            </div>
        </div>
    );
}
