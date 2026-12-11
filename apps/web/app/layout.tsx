import type { Metadata, Viewport } from "next";
import {
  Hind_Siliguri,
  JetBrains_Mono,
  Noto_Sans_Bengali,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import EmergencySosPill from "@/components/emergency/EmergencySosPill";
import SafetyTutorialModal from "@/components/emergency/SafetyTutorialModal";
import ServiceWorkerRegister from "@/components/pwa/ServiceWorkerRegister";
import ToastContainer from "@/components/ui/ToastContainer";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Danger Zone — Bangladesh Safety & Alert Map",
  description:
    "Real-time, crowdsourced community safety, alert, and danger zone map for Bangladesh",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${hindSiliguri.variable} ${notoSansBengali.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased bg-[var(--bg-page-stone)] text-[var(--ink-primary)] font-sans">
        <AntdRegistry>
          {children}
          <EmergencySosPill />
          <SafetyTutorialModal />
          <ServiceWorkerRegister />
          <ToastContainer />
        </AntdRegistry>
      </body>
    </html>
  );
}
