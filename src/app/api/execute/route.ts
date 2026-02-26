import { NextRequest, NextResponse } from "next/server";

const PISTON_URL = process.env.PISTON_URL || "https://emkc.org/api/v2/piston";

const LANGUAGE_MAP: Record<string, { language: string; version: string }> = {
    javascript: { language: "javascript", version: "18.15.0" },
    python: { language: "python", version: "3.10.0" },
    java: { language: "java", version: "15.0.2" },
    cpp: { language: "c++", version: "10.2.0" },
    c: { language: "c", version: "10.2.0" },
    typescript: { language: "typescript", version: "5.0.3" },
    go: { language: "go", version: "1.16.2" },
    rust: { language: "rust", version: "1.68.2" },
};

export async function POST(request: NextRequest) {
    try {
        const { code, language, stdin } = await request.json();

        if (!code || !language) {
            return NextResponse.json(
                { error: "Code and language are required" },
                { status: 400 }
            );
        }

        const langConfig = LANGUAGE_MAP[language];
        if (!langConfig) {
            return NextResponse.json(
                { error: `Unsupported language: ${language}` },
                { status: 400 }
            );
        }

        const response = await fetch(`${PISTON_URL}/execute`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(process.env.PISTON_KEY
                    ? { Authorization: process.env.PISTON_KEY }
                    : {}),
            },
            body: JSON.stringify({
                language: langConfig.language,
                version: langConfig.version,
                files: [{ content: code }],
                stdin: stdin || "",
                run_timeout: 10000,
                compile_timeout: 10000,
            }),
        });

        if (!response.ok) {
            return NextResponse.json(
                { error: "Code execution service unavailable" },
                { status: 503 }
            );
        }

        const result = await response.json();

        return NextResponse.json({
            output: result.run?.stdout || "",
            error: result.run?.stderr || "",
            exitCode: result.run?.code ?? -1,
            signal: result.run?.signal || null,
            compileOutput: result.compile?.stdout || "",
            compileError: result.compile?.stderr || "",
        });
    } catch (error) {
        console.error("Execute error:", error);
        return NextResponse.json(
            { error: "Failed to execute code" },
            { status: 500 }
        );
    }
}
