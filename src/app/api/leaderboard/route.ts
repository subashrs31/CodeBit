import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET /api/leaderboard — top users by solved problems
export async function GET() {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
                solutions: {
                    where: { passed: true },
                    select: {
                        id: true,
                        problem: { select: { difficulty: true } },
                    },
                    distinct: ["problemId"],
                },
            },
        });

        const leaderboard = users
            .map((u) => {
                const easy = u.solutions.filter((s) => s.problem.difficulty === "EASY").length;
                const medium = u.solutions.filter((s) => s.problem.difficulty === "MEDIUM").length;
                const hard = u.solutions.filter((s) => s.problem.difficulty === "HARD").length;
                const score = easy * 1 + medium * 3 + hard * 5;

                return {
                    id: u.id,
                    name: u.name || u.email.split("@")[0],
                    avatarUrl: u.avatarUrl,
                    solved: u.solutions.length,
                    easy,
                    medium,
                    hard,
                    score,
                };
            })
            .filter((u) => u.solved > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 50);

        return NextResponse.json(leaderboard);
    } catch (error) {
        console.error("GET /api/leaderboard error:", error);
        return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
    }
}
