import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./identity.css";
import "./notes/notes-theme.css";
import NotesLauncher from "./notes/notes-launcher";
import InstallAppButton from "./install-app-button";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EduVanta",
  description: "Knowledge shapes the future. An academic home for curious minds.",
  manifest: "/manifest.json",
  applicationName: "EduVanta",
  appleWebApp: { capable: true, title: "EduVanta", statusBarStyle: "default" },
  icons: { icon: "/graduation.png", apple: "/graduation.png" },
  themeColor: "#5b1730",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}><body className="min-h-full flex flex-col">{children}<NotesLauncher /><InstallAppButton /></body></html>;
}
