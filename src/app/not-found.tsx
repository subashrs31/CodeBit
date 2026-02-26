import Link from "next/link";
import { Terminal, ArrowLeft } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] px-6 text-center">
            <div className="space-y-6">
                {/* Glitch-style 404 */}
                <div className="relative">
                    <h1 className="text-[12rem] font-outfit font-black text-white/5 leading-none select-none">
                        404
                    </h1>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="p-4 bg-teal-neon/10 rounded-2xl border border-teal-neon/20">
                            <Terminal className="w-12 h-12 text-teal-neon" />
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <h2 className="text-2xl font-outfit font-bold text-white">
                        Page not found
                    </h2>
                    <p className="text-slate-400 max-w-md mx-auto">
                        The page you&apos;re looking for doesn&apos;t exist or has been moved.
                    </p>
                </div>

                <Link href="/">
                    <button className="inline-flex items-center gap-2 px-6 py-3 bg-teal-neon text-obsidian font-bold rounded-xl shadow-lg shadow-teal-neon/20 hover:shadow-teal-neon/40 transition-all">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </button>
                </Link>
            </div>
        </div>
    );
}
