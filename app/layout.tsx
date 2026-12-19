import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Provider from "./provider";

const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600", "700", "800", "900"] });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  title: "AI Testing Agent",
  description:
    "An AI agent that analyzes your GitHub repositories, writes unit tests, reviews them and opens pull requests.",
};

const isClerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const page = (
    <html lang="en" className={`${display.variable} ${code.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <Provider>{children}</Provider>
      </body>
    </html>
  );

  if (!isClerkConfigured) return page;

  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#c8f53c",
          colorPrimaryForeground: "#0a0d06",
          colorBackground: "#11170b",
          colorForeground: "#eef4e4",
          colorMuted: "#1a2310",
          colorMutedForeground: "#97a585",
          colorInput: "#1a2310",
          colorInputForeground: "#eef4e4",
          colorBorder: "#2c3a1d",
          colorNeutral: "#eef4e4",
          borderRadius: "0.75rem",
        },
      }}
    >
      {page}
    </ClerkProvider>
  );
}
