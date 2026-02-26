export default function Loading() {
    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-120px)]">
            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div className="w-12 h-12 border-2 border-teal-neon/20 rounded-full" />
                    <div className="absolute inset-0 w-12 h-12 border-2 border-transparent border-t-teal-neon rounded-full animate-spin" />
                </div>
                <p className="text-sm text-slate-500 font-medium animate-pulse">Loading...</p>
            </div>
        </div>
    );
}
