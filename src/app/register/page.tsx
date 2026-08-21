"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, displayName, password, inviteCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al crear la cuenta.");
        return;
      }
      router.push("/feed");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-accent-gradient" />
          <h1 className="text-2xl font-semibold tracking-tight">Unite a la comunidad</h1>
          <p className="mt-1 text-sm text-white/50">Necesitás un código de invitación</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 rounded-xl2 border border-border bg-surface p-6">
          <div>
            <label className="mb-1 block text-xs font-medium text-white/60">Código de invitación</label>
            <input
              className="w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm uppercase tracking-wider outline-none focus:border-white/30"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-white/60">Usuario</label>
            <input
              className="w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm outline-none focus:border-white/30"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              placeholder="sin espacios, 3-20 caracteres"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-white/60">Nombre para mostrar</label>
            <input
              className="w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm outline-none focus:border-white/30"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Opcional"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-white/60">Contraseña</label>
            <input
              type="password"
              className="w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm outline-none focus:border-white/30"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="mínimo 8 caracteres"
              required
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-accent-gradient py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-white/50">
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="text-white hover:underline">
            Ingresá
          </Link>
        </p>
      </div>
    </div>
  );
}
