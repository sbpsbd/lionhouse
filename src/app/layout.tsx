import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lionhouse — Thoughtful finds. Everyday essentials.",
  description: "Discover considered essentials and fresh finds at Lionhouse."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
