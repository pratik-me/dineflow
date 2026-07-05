// app/layout.tsx
import type { Metadata } from "next";
import Script from "next/script";
import { Saira, Geist } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import ToastProvider from "@/providers/toast-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const saira = Saira({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-saira",
});

export const metadata: Metadata = {
  title: "DineFlow",
  description: "A restaurant management application",
  icons: {
    icon: "./aleph-purple.png",
    apple: "./aleph-purple.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(saira.className, "font-sans", geist.variable)}
      suppressHydrationWarning
    >
      <head>
        <Script 
          src="/scripts/theme-init.ts" 
          strategy="beforeInteractive"           // Executes the script before react hydration happens 
        />
      </head>
      <body>
        <ThemeProvider defaultTheme="system" storageKey="medflow-theme">
          <ToastProvider />
          <TooltipProvider>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
