import type { Metadata, Viewport } from "next";
import { ZCOOL_KuaiLe, Noto_Sans_SC } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import AuthGate from "@/components/AuthGate";
import "./globals.css";

const display = ZCOOL_KuaiLe({ weight: "400", subsets: ["latin"], variable: "--font-display", preload: false });
const body = Noto_Sans_SC({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-body", preload: false });

export const metadata: Metadata = {
  title: "小红花",
  description: "送小红花，换共同的小心愿",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "小红花", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#FFF9F0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${display.variable} ${body.variable}`}>
      <body className="font-body">
        <AuthProvider>
          <AuthGate>{children}</AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
