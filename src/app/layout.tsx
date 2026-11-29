
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReviewBlind — Code Review Study",
  description:
    "A voluntary study using five JavaScript code review challenges and prewritten recommendations.",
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
