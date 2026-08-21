"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, X } from "lucide-react";

type SignaturePayload = {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder: string;
};

function uploadToCloudinary(
  file: File,
  sig: SignaturePayload,
  onProgress: (pct: number) => void
): Promise<{ secure_url: string; public_id: string; duration?: number }> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    form.append("api_key", sig.apiKey);
    form.append("timestamp", String(sig.timestamp));
    form.append("signature", sig.signature);
    form.append("folder", sig.folder);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/video/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error("Falló la subida a Cloudinary."));
      }
    };
    xhr.onerror = () => reject(new Error("Error de red durante la subida."));
    xhr.send(form);
  });
}

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "uploading" | "saving">("idle");
  const [error, setError] = useState<string | null>(null);

  function pickFile(f: File | null) {
    setError(null);
    if (!f) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }
    if (!f.type.startsWith("video/")) {
      setError("Elegí un archivo de video.");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Elegí un video primero.");
      return;
    }
    if (!title.trim()) {
      setError("Ponele un título al video.");
      return;
    }

    setError(null);
    setStatus("uploading");
    setProgress(0);

    try {
      const sigRes = await fetch("/api/upload-signature", { method: "POST" });
      if (!sigRes.ok) throw new Error("No se pudo iniciar la subida.");
      const sig: SignaturePayload = await sigRes.json();

      const uploaded = await uploadToCloudinary(file, sig, setProgress);

      setStatus("saving");
      const thumbnailUrl = uploaded.secure_url
        .replace("/upload/", "/upload/so_1,w_600,h_1067,c_fill,q_auto,f_jpg/")
        .replace(/\.[a-zA-Z0-9]+$/, ".jpg");

      const videoRes = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          cloudinaryId: uploaded.public_id,
          videoUrl: uploaded.secure_url,
          thumbnailUrl,
          duration: uploaded.duration,
        }),
      });

      if (!videoRes.ok) {
        const data = await videoRes.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo guardar el video.");
      }

      router.push("/feed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo salió mal.");
      setStatus("idle");
    }
  }

  const busy = status !== "idle";

  return (
    <div className="mx-auto max-w-lg px-4 pb-28 pt-8">
      <h1 className="mb-6 text-xl font-semibold tracking-tight">Subir video</h1>

      <form onSubmit={onSubmit} className="space-y-4">
        {!previewUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex aspect-[9/16] w-full max-w-[280px] flex-col items-center justify-center gap-3 rounded-xl2 border-2 border-dashed border-border bg-surface text-white/60 hover:border-white/30 hover:text-white/80"
          >
            <UploadCloud size={36} />
            <span className="text-sm">Tocá para elegir un video</span>
          </button>
        ) : (
          <div className="relative w-full max-w-[280px]">
            <video
              src={previewUrl}
              controls
              className="aspect-[9/16] w-full rounded-xl2 border border-border bg-black object-cover"
            />
            {!busy && (
              <button
                type="button"
                onClick={() => pickFile(null)}
                className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white"
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
        />

        <div>
          <label className="mb-1 block text-xs font-medium text-white/60">Título</label>
          <input
            className="w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm outline-none focus:border-white/30"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Demo de mi nuevo proyecto"
            disabled={busy}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-white/60">Descripción (opcional)</label>
          <textarea
            className="w-full rounded-lg border border-border bg-surface2 px-3 py-2 text-sm outline-none focus:border-white/30"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Contexto, stack usado, en qué querés feedback..."
            disabled={busy}
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        {status === "uploading" && (
          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface2">
              <div className="h-full bg-accent-gradient transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-white/50">Subiendo... {progress}%</p>
          </div>
        )}
        {status === "saving" && (
          <p className="flex items-center gap-2 text-xs text-white/50">
            <Loader2 size={14} className="animate-spin" /> Guardando...
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !file}
          className="w-full rounded-lg bg-accent-gradient py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Publicando..." : "Publicar"}
        </button>
      </form>
    </div>
  );
}
