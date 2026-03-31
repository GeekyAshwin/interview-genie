import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interview Genie",
  description: "Production-ready AI mock interview SaaS built with Next.js, Prisma, Auth.js, and OpenAI."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
