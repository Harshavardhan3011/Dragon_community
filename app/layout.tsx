import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LoadingScreen from "@/components/layout/LoadingScreen";
import GamingBackground from "@/components/layout/GamingBackground";
import { ToastProvider } from "@/components/ui/Toast";
import { siteConfig } from "@/config/site";

// Phase 2 custom providers
import PerformanceProvider from "@/components/providers/PerformanceProvider";
import AnimationProvider from "@/components/providers/AnimationProvider";
import ThreeProvider from "@/components/providers/ThreeProvider";

// Phase 2 global effects
import CinematicIntro from "@/components/animation/CinematicIntro";
import CustomCursor from "@/components/animation/CustomCursor";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Free Fire & PC Gaming Community`,
    template: `%s | ${siteConfig.name}`,
  },
  description: "Join Dragon Up for Free Fire gameplay, PC gaming adventures, livestreams, highlights, community updates, and future gaming events.",
  keywords: ["Dragon Up", "Free Fire", "PC Gaming", "Gaming Community", "Livestream", "Gaming Highlights", "Gaming Tournaments"],
  authors: [{ name: siteConfig.creator }],
  creator: siteConfig.creator,
  icons: {
    icon: [
      { url: "/logos/DragonProfile.jpg" },
      { url: "/logos/DragonProfile.jpg", type: "image/jpeg" },
    ],
    shortcut: "/logos/DragonProfile.jpg",
    apple: "/logos/DragonProfile.jpg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Free Fire & PC Gaming Community`,
    description: "Join Dragon Up for Free Fire gameplay, PC gaming adventures, livestreams, highlights, community updates, and future gaming events.",
    images: [{ url: "/logos/DragonProfile.jpg", width: 800, height: 800, alt: "Dragon Up Gaming Logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | Free Fire & PC Gaming Community`,
    description: "Join Dragon Up for Free Fire gameplay, PC gaming adventures, and future gaming events.",
    images: ["/logos/DragonProfile.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#030403",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <GamingBackground />
        <ToastProvider>
          <PerformanceProvider>
            <AnimationProvider>
              <ThreeProvider>
                <LoadingScreen />
                <CinematicIntro />
                <CustomCursor />
                <Navbar />
                <main id="main-content">{children}</main>
                <Footer />
              </ThreeProvider>
            </AnimationProvider>
          </PerformanceProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
