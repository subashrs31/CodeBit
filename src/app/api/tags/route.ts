import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getUserRole, isAdmin } from "@/lib/rbac";
import { createTagSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

// GET /api/tags — list all tags
export async function GET() {
    try {
        const tags = await prisma.tag.findMany({
            include: { _count: { select: { problems: true } } },
            orderBy: { name: "asc" },
        });
        return NextResponse.json(tags);
    } catch (error) {
        console.error("GET /api/tags error:", error);
        return NextResponse.json({ error: "Failed to fetch tags" }, { status: 500 });
    }
}

// POST /api/tags — create tag (Admin only)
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
        const validated = createTagSchema.parse(body);

        const tag = await prisma.tag.create({ data: validated });
        return NextResponse.json(tag, { status: 201 });
    } catch (error) {
        console.error("POST /api/tags error:", error);
        return NextResponse.json({ error: "Failed to create tag" }, { status: 500 });
    }
}
