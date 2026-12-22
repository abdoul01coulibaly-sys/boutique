"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";

const MAX_SIDE = 1600;

/** Réduit la photo à 1600 px maximum et la convertit en JPEG, directement sur l'appareil. */
async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Ce fichier n'est pas une photo lisible");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // fond blanc pour les PNG transparents
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  if (!blob) throw new Error("Conversion impossible");
  return { blob, w, h };
}

type Pending = { key: string; name: string; error?: string };

export function ImageUploader({ images, onChange, onBusyChange }: {
  images: string[];
  onChange: (images: string[]) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [urlDraft, setUrlDraft] = useState("");
  const [showUrl, setShowUrl] = useState(false);
  const busy = pending.some((p) => !p.error);
  useEffect(() => onBusyChange?.(busy), [busy, onBusyChange]);

  async function upload(files: FileList) {
    const list = Array.from(files);
    const jobs = list.map((f, i) => ({ key: `${Date.now()}-${i}`, name: f.name, file: f }));
    setPending((p) => [...p, ...jobs.map(({ key, name }) => ({ key, name }))]);

    const added: string[] = [];
    // Une photo après l'autre : plus fiable sur une connexion mobile
    for (const job of jobs) {
      try {
        const { blob, w, h } = await shrink(job.file);
        const fd = new FormData();
        fd.append("file", blob, "photo.jpg");
        const res = await fetch(`/api/admin/images?w=${w}&h=${h}`, { method: "POST", body: fd });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || `Erreur ${res.status}`);
        added.push(json.url);
        onChange([...images, ...added]);
        setPending((p) => p.filter((x) => x.key !== job.key));
      } catch (e) {
        const msg =
          e instanceof TypeError ? "Connexion interrompue, réessayez" : e instanceof Error ? e.message : "Échec de l'envoi";
        setPending((p) => p.map((x) => (x.key === job.key ? { ...x, error: msg } : x)));
      }
    }
  }

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((src, i) => (
          <div key={src + i} className="group relative aspect-[3/4] overflow-hidden rounded-md bg-stone-100 ring-1 ring-stone-200">
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-stone-900 px-1.5 py-0.5 text-[10px] text-white">Principale</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 text-sm">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="px-2 py-1 disabled:opacity-30" aria-label="Avancer">←</button>
              <button type="button" onClick={() => onChange(images.filter((_, k) => k !== i))} className="px-2 py-1 text-rose-700" aria-label="Retirer">✕</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="px-2 py-1 disabled:opacity-30" aria-label="Reculer">→</button>
            </div>
          </div>
        ))}
        {pending.map((p) => (
          <div key={p.key} className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-md bg-stone-50 p-2 text-center text-xs ring-1 ring-stone-200">
            {p.error ? (
              <>
                <span className="text-rose-700">{p.error}</span>
                <button type="button" className="underline" onClick={() => setPending((x) => x.filter((y) => y.key !== p.key))}>Fermer</button>
              </>
            ) : (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-stone-900" />
                <span className="text-stone-500">Envoi…</span>
              </>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-stone-300 text-sm text-stone-600 hover:border-stone-900"
        >
          <span className="text-2xl leading-none">+</span>
          Ajouter des photos
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) upload(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="mt-2 text-xs text-stone-500">
        La première photo est l&apos;image principale. Avec autant de photos que de couleurs, chaque photo s&apos;affiche quand le client choisit la couleur correspondante (même ordre).
      </p>
      <div className="mt-2 text-xs">
        {showUrl ? (
          <div className="flex gap-2">
            <input value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)} placeholder="https://…/photo.jpg" className="input" />
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                const u = urlDraft.trim();
                if (/^(https?:\/\/|\/)/.test(u)) onChange([...images, u]);
                setUrlDraft("");
                setShowUrl(false);
              }}
            >
              Ajouter
            </button>
          </div>
        ) : (
          <button type="button" className="text-stone-500 underline" onClick={() => setShowUrl(true)}>Ajouter une image par son adresse web</button>
        )}
      </div>
    </div>
  );
}
