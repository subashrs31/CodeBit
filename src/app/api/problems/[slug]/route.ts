import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getUserRole, isAdmin } from "@/lib/rbac";
import { updateProblemSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

// GET /api/problems/[slug] — single problem detail
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;

    try {
        const problem = await prisma.problem.findUnique({
            where: { slug },
            include: {
                category: true,
                tags: { include: { tag: true } },
                _count: { select: { solutions: true } },
            },
        });

        if (!problem) {
            return NextResponse.json({ error: "Problem not found" }, { status: 404 });
        }

        // Increment view count
        await prisma.problem.update({
            where: { slug },
            data: { viewCount: { increment: 1 } },
        });

        return NextResponse.json(problem);
    } catch (error) {
        console.error("GET /api/problems/[slug] error:", error);
        return NextResponse.json({ error: "Failed to fetch problem" }, { status: 500 });
    }
}

// PUT /api/problems/[slug] — update a problem (Admin only)
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;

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
        const validated = updateProblemSchema.parse(body);

        const { tagIds, ...updateData } = validated;

        // If tagIds provided, delete existing and recreate
        if (tagIds) {
            const problem = await prisma.problem.findUnique({ where: { slug } });
            if (problem) {
                await prisma.problemTag.deleteMany({ where: { problemId: problem.id } });
            }
        }

        const problem = await prisma.problem.update({
            where: { slug },
            data: {
                ...updateData,
                boilerplate: updateData.boilerplate || undefined,
                testCases: updateData.testCases || undefined,
                tags: tagIds
                    ? {
                        create: tagIds.map((tagId) => ({
                            tag: { connect: { id: tagId } },
                        })),
                    }
                    : undefined,
            },
            include: {
                category: true,
                tags: { include: { tag: true } },
            },
        });

        return NextResponse.json(problem);
    } catch (error) {
        console.error("PUT /api/problems/[slug] error:", error);
        return NextResponse.json({ error: "Failed to update problem" }, { status: 500 });
    }
}

// DELETE /api/problems/[slug] — delete a problem (Admin only)
export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;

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

        await prisma.problem.delete({ where: { slug } });
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DELETE /api/problems/[slug] error:", error);
        return NextResponse.json({ error: "Failed to delete problem" }, { status: 500 });
    }
}
