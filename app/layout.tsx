import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { auth } from "@/auth";
import HolidayGreeting from "./holiday-greeting";
import "./globals.css";
import "./identity.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EduVanta",
  description: "Knowledge shapes the future. An academic home for curious minds.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const displayName = session?.user?.name || "Student";
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        {session?.user && <HolidayGreeting displayName={displayName} />}
      </body>
    </html>
  );
}
