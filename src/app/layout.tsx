
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReviewBlind — Think First. Review Smarter.",
  description:
    "An experimentation-driven AI-assisted code review platform investigating automation bias and developer decision accuracy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
