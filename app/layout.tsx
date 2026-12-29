import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./identity.css";
import "./notes/notes-theme.css";
import "./seasonal-theme.css";
import NotesLauncher from "./notes/notes-launcher";
import SeasonalTheme from "./seasonal-theme";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EduVanta",
  description: "Knowledge shapes the future. An academic home for curious minds.",
  manifest: "/manifest.json",
  applicationName: "EduVanta",
  appleWebApp: { capable: true, title: "EduVanta", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/api/app-icon", sizes: "512x512", type: "image/svg+xml" }],
    apple: [{ url: "/graduation.png", sizes: "512x512", type: "image/png" }]
  },
  themeColor: "#2688f7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}><body className="min-h-full flex flex-col"><SeasonalTheme />{children}<NotesLauncher /></body></html>;
}
