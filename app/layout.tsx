import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Provider from "./provider";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", weight: ["400", "500", "600", "700"] });
const serif = Instrument_Serif({ subsets: ["latin"], variable: "--font-instrument", weight: "400", style: ["normal", "italic"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "AI Testing Agent: autonomous unit-test generation",
  description:
    "An AI agent that analyzes your GitHub repositories, writes unit tests, reviews them and opens pull requests.",
};

const isClerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;

// Applies the saved theme before paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="graphite"||t==="paper")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const page = (
    <html lang="en" data-theme="paper" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="min-h-screen">
        <Script id="theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <div className="paper-grain" aria-hidden />
        <Provider clerkEnabled={isClerkConfigured}>{children}</Provider>
      </body>
    </html>
  );

  if (!isClerkConfigured) return page;

  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#141413",
          colorPrimaryForeground: "#F4F1EA",
          colorBackground: "#F8F6F1",
          colorForeground: "#141413",
          colorMuted: "#EAE5DB",
          colorMutedForeground: "#57534E",
          colorInput: "#F4F1EA",
          colorInputForeground: "#141413",
          colorBorder: "#C9C2B4",
          colorNeutral: "#141413",
          colorDanger: "#E03E1A",
          borderRadius: "0px",
        },
      }}
    >
      {page}
    </ClerkProvider>
  );
}
