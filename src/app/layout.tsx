import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kite",
  description: "Good places to be in person in Austin, and what each one says about phones.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
