// ============================================
// FILE: app/layout.jsx
// ============================================
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "Shivam Roy - Full Stack Developer",
  description: "Professional portfolio of Shivam Roy - Full Stack Developer specializing in MERN Stack, React, Node.js, and modern web technologies.",
  keywords: "Shivam Roy, Full Stack Developer, MERN Stack, React, Node.js, Portfolio, Web Developer",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#2196f3" />
        <meta name="google-site-verification" content="43OO9ZJqfb7aarEyy6AzP_rSo7OUqQDyF93IMhuWfQA" />
        {/* Favicon */}
        <link rel="icon" type="image/svg+xml" href="/icon-192.svg" />
      </head>
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="grow">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
