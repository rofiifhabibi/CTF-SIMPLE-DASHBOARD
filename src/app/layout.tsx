import type { Metadata } from "next";
import "./globals.css";
import { NotificationProvider } from "@/components/notifications";

export const metadata: Metadata = {
  title: "CTF Dashboard — FIRST BLOOD",
  description: "Dashboard CTF kartun pastel. Masuk dengan nama saja, unduh attachment, submit flag, raih first blood!",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <NotificationProvider>{children}</NotificationProvider>
      </body>
    </html>
  );
}
