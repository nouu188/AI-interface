import type { Metadata } from "next";
import { Newsreader, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// DESIGN.md typography: Copernicus/StyreneB are licensed Anthropic faces and
// unavailable as web fonts. Open-source substitutes matched to the live app:
//   - Newsreader → the serif display voice (wordmark, greeting, h1/h2/h3) —
//     a transitional serif close to Claude's "Copernicus" (sturdier + warmer
//     than Cormorant, moderate stroke contrast).
//   - Inter → the humanist sans for body, UI, labels
//   - JetBrains Mono → all code + terminal text
const fontSerif = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const fontSans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const fontMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Claude — Chat",
  description: "A warm, editorial AI chat interface.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={{ colorScheme: "dark" }}
      className={`${fontSerif.variable} ${fontSans.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="bg-canvas text-body flex min-h-full flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
