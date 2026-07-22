import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Link - AI 출산 준비 비서",
  description: "임신부터 돌까지, AI가 기억하는 개인 맞춤형 출산 준비 비서",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon-192.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8415f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">
        <div className="mx-auto flex min-h-screen max-w-md flex-col">{children}</div>
      </body>
    </html>
  );
}
