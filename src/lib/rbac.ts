import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

export async function getUserRole(supabaseId: string): Promise<Role | null> {
    try {
        const user = await prisma.user.findUnique({
            where: { supabaseId },
            select: { role: true },
        });
        return user?.role ?? null;
    } catch {
        return null;
    }
}

export async function getUserBySupabaseId(supabaseId: string) {
    try {
        return await prisma.user.findUnique({
            where: { supabaseId },
        });
    } catch {
        return null;
    }
}

export function isAdmin(role: Role | null): boolean {
    return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function isSuperAdmin(role: Role | null): boolean {
    return role === "SUPER_ADMIN";
}

export async function requireRole(supabaseId: string, requiredRole: Role) {
    const role = await getUserRole(supabaseId);

    if (!role) {
        throw new Error("User not found");
    }

    if (requiredRole === "ADMIN" && !isAdmin(role)) {
        throw new Error("Insufficient permissions: Admin required");
    }

    if (requiredRole === "SUPER_ADMIN" && !isSuperAdmin(role)) {
        throw new Error("Insufficient permissions: Super Admin required");
    }

    return role;
}
