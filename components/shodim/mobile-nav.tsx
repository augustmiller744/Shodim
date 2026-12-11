"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon } from "./app-icons";

export function MobileNav({ role }: { role?: "user" | "admin" }) {
  const path = usePathname();
  const tabs = [
    { href: "/", icon: "ticket", label: "Афиша", active: path === "/" || path.startsWith("/events/") },
    { href: "/discover", icon: "discover", label: "Подбор", active: path === "/discover" },
    { href: role === "admin" ? "/admin" : role ? "/profile" : "/login",
      icon: role === "admin" ? "admin" : "profile", label: role === "admin" ? "Админ-панель" : role ? "Профиль" : "Войти",
      active: ["/login", "/profile", "/admin"].includes(path) },
  ] as const;
  return <nav className="tab-bar" aria-label="Навигация приложения">
    {tabs.map(tab => <Link key={tab.href} href={tab.href} aria-current={tab.active ? "page" : undefined}>
      <span><AppIcon name={tab.icon} /></span>{tab.label}
    </Link>)}
  </nav>;
}
