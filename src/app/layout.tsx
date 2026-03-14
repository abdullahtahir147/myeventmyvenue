import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ShortlistProvider } from "@/components/shortlist-provider";
import { CompareProvider } from "@/components/compare-provider";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "MyEventMyVenue — Find the perfect venue for your event in East London",
  description:
    "Discover unique venues for birthdays, comedy nights, workshops, networking events, and more across East London.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen flex flex-col bg-[#fafafa] text-gray-900 antialiased">
        <ShortlistProvider>
          <CompareProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </CompareProvider>
        </ShortlistProvider>
      </body>
    </html>
  );
}
