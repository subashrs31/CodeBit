import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getUserRole, isAdmin } from "@/lib/rbac";
import { createCategorySchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

// GET /api/categories — list all categories
export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            include: { _count: { select: { problems: true } } },
            orderBy: { name: "asc" },
        });
        return NextResponse.json(categories);
    } catch (error) {
        console.error("GET /api/categories error:", error);
        return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
    }
}

// POST /api/categories — create category (Admin only)
export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const role = await getUserRole(user.id);
        if (!isAdmin(role)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const body = await request.json();
        const validated = createCategorySchema.parse(body);

        const category = await prisma.category.create({ data: validated });
        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        console.error("POST /api/categories error:", error);
        return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
    }
}
