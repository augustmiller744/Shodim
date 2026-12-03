import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Сходим — Афиша",
  description: "Афиша спектаклей и концертов",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
