export default function ProblemSkeleton() {
    return (
        <div className="bg-obsidian/40 border border-white/5 rounded-2xl p-5 animate-pulse">
            <div className="flex items-start justify-between mb-4">
                <div className="space-y-3 flex-1">
                    <div className="h-6 bg-white/10 rounded-md w-3/4" />
                    <div className="flex gap-2">
                        <div className="h-4 bg-white/10 rounded-full w-20" />
                        <div className="h-4 bg-white/10 rounded-full w-16" />
                    </div>
                </div>
                <div className="h-8 w-8 bg-white/10 rounded-full" />
            </div>
            <div className="h-4 bg-white/5 rounded-md w-full mb-2" />
            <div className="h-4 bg-white/5 rounded-md w-2/3" />
            <div className="mt-6 flex items-center justify-between">
                <div className="h-4 bg-white/10 rounded-md w-24" />
                <div className="h-8 bg-white/10 rounded-lg w-24" />
            </div>
        </div>
    );
}
