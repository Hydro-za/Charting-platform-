import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Charting Platform",
  description: "A professional multi-market charting workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}