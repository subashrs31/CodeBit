import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getUserRole, isAdmin } from "@/lib/rbac";
import { createProblemSchema } from "@/lib/validations";
import { NextRequest, NextResponse } from "next/server";

// GET /api/problems — paginated problem list with filters
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const difficulty = searchParams.get("difficulty");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const skip = (page - 1) * limit;

    try {
        const where: Record<string, unknown> = { isPublished: true };

        if (difficulty) {
            where.difficulty = difficulty;
        }
        if (category) {
            where.category = { slug: category };
        }
        if (search) {
            where.OR = [
                { title: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
            ];
        }

        const [problems, total] = await Promise.all([
            prisma.problem.findMany({
                where,
                select: {
                    id: true,
                    title: true,
                    slug: true,
                    difficulty: true,
                    category: { select: { name: true, slug: true } },
                    tags: { include: { tag: true } },
                    companyTags: true,
                    viewCount: true,
                    _count: { select: { solutions: true } },
                    createdAt: true,
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma.problem.count({ where }),
        ]);

        return NextResponse.json({
            problems,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("GET /api/problems error:", error);
        return NextResponse.json({ error: "Failed to fetch problems" }, { status: 500 });
    }
}

// POST /api/problems — create a new problem (Admin only)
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
        const validated = createProblemSchema.parse(body);

        const { tagIds, ...problemData } = validated;

        const problem = await prisma.problem.create({
            data: {
                ...problemData,
                boilerplate: problemData.boilerplate || undefined,
                testCases: problemData.testCases || undefined,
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

        return NextResponse.json(problem, { status: 201 });
    } catch (error) {
        console.error("POST /api/problems error:", error);
        if (error instanceof Error && error.name === "ZodError") {
            return NextResponse.json({ error: "Validation failed", details: error }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to create problem" }, { status: 500 });
    }
}
