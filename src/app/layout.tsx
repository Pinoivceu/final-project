import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/theme-provider";
const inter = Inter({
  subsets: ["latin"],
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
      <body className={`${inter.className} font-sans antialiased`}>
        <main><ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >{children}</ThemeProvider>
        </main>
        <Toaster />
      </body>
    </html>
  );
}
