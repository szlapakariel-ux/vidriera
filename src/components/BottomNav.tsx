"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, UploadCloud, User, ShieldCheck } from "lucide-react";

export default function BottomNav({
  username,
  isAdmin,
}: {
  username: string;
  isAdmin: boolean;
}) {
  const pathname = usePathname();

  const items = [
    { href: "/feed", label: "Inicio", icon: Home },
    { href: "/upload", label: "Subir", icon: UploadCloud },
    { href: `/profile/${username}`, label: "Perfil", icon: User },
    ...(isAdmin ? [{ href: "/admin/invites", label: "Invitar", icon: ShieldCheck }] : []),
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-border bg-surface/95 backdrop-blur">
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/feed" && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 text-[10px] ${
              active ? "text-white" : "text-white/40"
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
