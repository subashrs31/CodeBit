import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

// POST /api/solutions — submit a solution
export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { problemId, code, language, passed } = await request.json();

        if (!problemId || !code || !language) {
            return NextResponse.json(
                { error: "problemId, code, and language required" },
                { status: 400 }
            );
        }

        // Get or create prisma user
        const dbUser = await prisma.user.findUnique({
            where: { supabaseId: user.id },
        });

        if (!dbUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const solution = await prisma.solution.create({
            data: {
                code,
                language,
                passed: passed || false,
                userId: dbUser.id,
                problemId,
            },
        });

        return NextResponse.json(solution, { status: 201 });
    } catch (error) {
        console.error("POST /api/solutions error:", error);
        return NextResponse.json({ error: "Failed to submit solution" }, { status: 500 });
    }
}

// GET /api/solutions — user's solutions
export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const dbUser = await prisma.user.findUnique({
            where: { supabaseId: user.id },
        });

        if (!dbUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const problemId = searchParams.get("problemId");

        const where: Record<string, unknown> = { userId: dbUser.id };
        if (problemId) where.problemId = problemId;

        const solutions = await prisma.solution.findMany({
            where,
            include: { problem: { select: { title: true, slug: true, difficulty: true } } },
            orderBy: { createdAt: "desc" },
            take: 50,
        });

        return NextResponse.json(solutions);
    } catch (error) {
        console.error("GET /api/solutions error:", error);
        return NextResponse.json({ error: "Failed to fetch solutions" }, { status: 500 });
    }
}
