import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import Navbar from "@/components/navbar/Navbar";
import StoreHydration from "@/components/StoreHydration";
import Toast from "@/components/Toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Sonar Maati",
  description: "Official Website of Sonar Maati",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="silk"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-full pt-25">
        <AuthProvider>
          <StoreHydration />
          <Toast />
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
