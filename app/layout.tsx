import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Prompt App (Bootstrap)",
  description: "A simple, lightweight AI prompt interface built with React Bootstrap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}