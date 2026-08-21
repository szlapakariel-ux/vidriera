"use client";

import { usePathname } from "next/navigation";
import BottomNav from "./BottomNav";

type SessionUser = { username: string; isAdmin: boolean } | null;

export default function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const showNav = !!user && !isAuthPage;

  return (
    <>
      <div className={showNav ? "pb-14" : ""}>{children}</div>
      {showNav && user && <BottomNav username={user.username} isAdmin={user.isAdmin} />}
    </>
  );
}
