import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "AI Career Accelerator",
  description:
    "AI-powered career development platform for gig workers and career switchers.",
  metadataBase: new URL("https://agentic-706896fb.vercel.app"),
  openGraph: {
    title: "AI Career Accelerator",
    description:
      "Personalized AI insights, learning paths, and job matching to accelerate your next career move.",
    url: "https://agentic-706896fb.vercel.app",
    siteName: "AI Career Accelerator",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "AI Career Accelerator platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Career Accelerator",
    description:
      "Personalized AI platform for resume analysis, job matching, and interview prep.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="app-shell">
          <Header />
          <main className="app-main">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
