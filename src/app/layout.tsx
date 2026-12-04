import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import NavBar from "@/components/NavBar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Briefly | AI Content Summarizer",
  description: "Distill long-form content into actionable insights.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <NavBar />
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 mb-24 md:mb-0 z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
