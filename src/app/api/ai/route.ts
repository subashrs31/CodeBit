import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
    try {
        const { action, problem, code, language } = await request.json();

        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your-gemini-api-key") {
            return NextResponse.json(
                { error: "Gemini API Key not configured. Please add it to your .env file." },
                { status: 500 }
            );
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        let prompt = "";

        if (action === "hint") {
            prompt = `
You are a brilliant DSA coach. A student is working on the following problem:
Problem: ${problem.title}
Description: ${problem.description}
Current Language: ${language}

The student has written this code so far:
\`\`\`${language}
${code}
\`\`\`

Provide a subtle, helpful hint to guide them toward the solution without giving away the full answer. Keep it under 3 sentences. Focus on the algorithmic approach or a common edge case.
`;
        } else if (action === "review") {
            prompt = `
You are a senior software engineer conducting a code review. A developer has submitted this solution for:
Problem: ${problem.title}
Language: ${language}

Code:
\`\`\`${language}
${code}
\`\`\`

Review the code for:
1. Time and Space complexity.
2. Code quality and readability.
3. Potential bug or edge cases.
4. Suggestions for optimization.

Provide a concise, encouraging review. Use bullet points for key findings.
`;
        } else {
            return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({ text });
    } catch (error: any) {
        console.error("AI Error:", error);
        return NextResponse.json(
            { error: "Failed to generate AI response" },
            { status: 500 }
        );
    }
}
