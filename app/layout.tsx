import type { Metadata, Viewport } from "next";
import { MobileNav } from "@/components/shodim/mobile-nav";
import { currentUser } from "@/lib/shodim-auth";
import "./globals.css";
export const metadata: Metadata = {
  title: "Сходим — Афиша",
  description: "Афиша спектаклей и концертов",
  applicationName: "Сходим",
  appleWebApp: { capable: true, title: "Сходим" },
  icons: { icon: "/shodim/app-192.png", apple: "/shodim/app-180.png" },
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fbfafa",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  return (
    <html lang="ru">
      <body suppressHydrationWarning>
        <div className="app-frame">{children}<MobileNav role={user?.role} /></div>
      </body>
    </html>
  );
}
