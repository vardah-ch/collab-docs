import "./globals.css";
import type { ReactNode } from "react";

export const metadata = { title: "Collab Docs", description: "A lightweight collaborative document editor" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
