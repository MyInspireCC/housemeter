import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { SkipLink } from "@/components/ui/skip-link";
import { DemoProvider } from "@/lib/demo/store";
import { DialogHost } from "@/components/shell/dialog-host";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "HouseMeter — Shared electricity, simplified",
  description:
    "Manage shared household electricity with clear meter readings, recharges, contributions, and balances so everyone knows what they use and owe.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <SkipLink />
        <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
          <DemoProvider>
            {children}
            <DialogHost />
          </DemoProvider>
        </Suspense>
      </body>
    </html>
  );
}
