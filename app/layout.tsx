import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "GT3 Setup Engineer",
  description:
    "Interactive GT3 race car setup simulator. Experiment with vehicle setup and instantly visualize how handling and performance change.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0c",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="no-print sticky top-0 z-50 border-b border-white/[0.06] bg-carbon/70 backdrop-blur-glass">
          <nav className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent font-mono text-[13px] font-bold text-black shadow-glow transition-transform group-hover:scale-105">
                G3
              </span>
              <span className="text-sm font-semibold tracking-wide text-white">
                GT3 Setup Engineer
              </span>
            </Link>
            <div className="flex items-center gap-1 text-sm">
              <Link
                href="/simulator"
                className="rounded-lg px-3 py-1.5 text-gray-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Simulator
              </Link>
              <Link
                href="/help"
                className="rounded-lg px-3 py-1.5 text-gray-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Help
              </Link>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
