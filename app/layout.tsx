import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevRank - Discover Rwanda’s GitHub developers",
  description: "Discover Rwanda’s GitHub developers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
