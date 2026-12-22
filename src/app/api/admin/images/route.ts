import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

// Vercel limite le corps d'une requête à 4,5 Mo : les photos sont réduites dans le navigateur avant l'envoi.
const MAX_BYTES = 4 * 1024 * 1024;

/** Reconnaît le format réel du fichier à partir de ses premiers octets. */
function sniff(b: Buffer): string | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (b.toString("ascii", 4, 8) === "ftyp" && /^avi[fs]$/.test(b.toString("ascii", 8, 12))) return "image/avif";
  if (b.toString("ascii", 0, 3) === "GIF") return "image/gif";
  return null;
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  let file: FormDataEntryValue | null;
  try {
    file = (await req.formData()).get("file");
  } catch {
    return NextResponse.json({ error: "Envoi illisible" }, { status: 400 });
  }
  if (!(file instanceof File)) return NextResponse.json({ error: "Aucun fichier reçu" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Photo trop lourde (4 Mo maximum)" }, { status: 413 });

  const data = Buffer.from(await file.arrayBuffer());
  const mimeType = sniff(data);
  if (!mimeType) {
    return NextResponse.json({ error: "Format non reconnu : utilisez une photo JPEG, PNG ou WebP" }, { status: 415 });
  }

  const num = (k: string) => {
    const v = Number(new URL(req.url).searchParams.get(k));
    return Number.isInteger(v) && v > 0 && v < 20000 ? v : null;
  };
  const image = await db.image.create({
    data: { data, mimeType, size: data.length, width: num("w"), height: num("h") },
    select: { id: true },
  });
  return NextResponse.json({ url: `/api/images/${image.id}` });
}
