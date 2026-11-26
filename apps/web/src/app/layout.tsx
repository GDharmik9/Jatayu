import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jatayu — Atmospheric Intelligence for Families",
  description:
    "GenAI-powered Urban Air Quality & Winter Smog Assistant translating live pollution physics into personalized family action.",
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
