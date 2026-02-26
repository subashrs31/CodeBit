export function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .trim();
}

export function formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export function getDifficultyColor(difficulty: string) {
    switch (difficulty) {
        case "EASY":
            return { text: "text-green-400", bg: "bg-green-400/10", border: "border-green-400/20" };
        case "MEDIUM":
            return { text: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/20" };
        case "HARD":
            return { text: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/20" };
        default:
            return { text: "text-slate-400", bg: "bg-slate-400/10", border: "border-slate-400/20" };
    }
}
