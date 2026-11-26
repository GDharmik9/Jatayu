import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0F172A",
};

export const metadata: Metadata = {
  title: "Jatayu — Atmospheric Intelligence for Families",
  description:
    "GenAI-powered Urban Air Quality & Winter Smog Assistant translating live pollution physics into personalized family action.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/jatayu-logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="bg-slate-50 text-slate-900 font-sans antialiased"
      >
        {children}
      </body>
    </html>
  );
}
