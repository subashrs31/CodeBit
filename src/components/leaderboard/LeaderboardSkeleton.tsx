export default function LeaderboardSkeleton() {
    return (
        <div className="space-y-4 animate-pulse">
            {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center gap-4">
                    <div className="h-6 w-6 bg-white/10 rounded-full" />
                    <div className="h-10 w-10 bg-white/10 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-white/10 rounded-md w-1/3" />
                        <div className="h-3 bg-white/5 rounded-md w-1/4" />
                    </div>
                    <div className="h-6 w-16 bg-white/10 rounded-md" />
                </div>
            ))}
        </div>
    );
}
