/* eslint-disable @next/next/no-page-custom-font */
import "./globals.css";
import PrelineScript from "@/app/components/PrelineScript";
import HackerBootOverlay from "@/app/components/HackerBootOverlay";
import BackToTop from "@/app/components/BackToTop";
import QuickCommandPalette from "@/app/components/QuickCommandPalette";

export const metadata = {
  title: "Kayfolios",
  description: "My Website Portfolio",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@300..700&display=swap" rel="stylesheet" />
        <link rel="icon" href="/Logo_kay.png" />
      </head>
      <body
        style={{ fontFamily: "Fira Code, monospace" }}
        className="bg-background text-primaryWhite antialiased selection:bg-primaryYellow selection:text-background"
        suppressHydrationWarning={true}
      >
        <HackerBootOverlay />
        <QuickCommandPalette />
        {children}
        <BackToTop />
        <PrelineScript />
      </body>
    </html>
  );
}
