import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Instrument_Sans } from "next/font/google";
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/theme-provider";
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AgriManage",
    template: "%s | AgriManage",
  },
  description: "Platform manajemen lahan, tanaman, tugas, dan produksi kopi untuk owner dan mandor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${instrumentSans.variable} font-sans antialiased`}
        style={{ "--font-app": "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif" } as CSSProperties}
      >
        <a
          href="#main-content"
          className="sr-only fixed left-4 top-4 z-[100] rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only"
        >
          Lewati ke konten utama
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Toaster position="bottom-right" closeButton richColors />
      </body>
    </html>
  );
}
