"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-white/70 hover:bg-surface2"
    >
      <LogOut size={13} /> Salir
    </button>
  );
}
