import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Archivo, Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Provider from "./provider";

const display = Archivo({ subsets: ["latin"], variable: "--font-display", axes: ["wdth"] });
const body = Geist({ subsets: ["latin"], variable: "--font-body" });
const brand = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", axes: ["opsz", "wdth"] });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  title: "AI Testing Agent",
  description:
    "An AI agent that analyzes your GitHub repositories, writes unit tests, reviews them and opens pull requests.",
};

const isClerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const page = (
    <html lang="en" className={`${display.variable} ${body.variable} ${brand.variable} ${code.variable}`}>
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
          colorPrimary: "#d6f57a",
          colorPrimaryForeground: "#10170a",
          colorBackground: "#121a0c",
          colorForeground: "#f1f6e4",
          colorMuted: "#1a2512",
          colorMutedForeground: "#a2af8c",
          colorInput: "#1a2512",
          colorInputForeground: "#f1f6e4",
          colorBorder: "#2a3a1f",
          colorNeutral: "#f1f6e4",
          borderRadius: "0.75rem",
        },
      }}
    >
      {page}
    </ClerkProvider>
  );
}
