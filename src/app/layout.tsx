import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Navbar from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
    title: {
        default: "CodeByte | Elite DSA Mastering Platform",
        template: "%s | CodeByte"
    },
    description: "Accelerate your algorithm skills with interactive code walkthroughs and AI-powered hints.",
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    openGraph: {
        title: "CodeByte | Elite DSA Mastering Platform",
        description: "Master Data Structures and Algorithms with AI-powered coaching.",
        url: "https://codebyte.dev",
        siteName: "CodeByte",
        images: [
            {
                url: "/og-image.png",
                width: 1200,
                height: 630,
            },
        ],
        locale: "en_US",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "CodeByte | Elite DSA Mastering Platform",
        description: "Master Data Structures and Algorithms with AI-powered coaching.",
        images: ["/og-image.png"],
    },
    // themeColor is moved to viewport
};

export const viewport = {
    themeColor: "#0F172A",
    colorScheme: "dark",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body
                className={cn(
                    inter.variable,
                    outfit.variable,
                    "font-sans bg-background text-foreground min-h-screen"
                )}
            >
                <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,245,255,0.05)_0%,transparent_50%)] pointer-events-none" />
                <Navbar />
                <main className="relative z-10 pt-24">{children}</main>
            </body>
        </html>
    );
}
