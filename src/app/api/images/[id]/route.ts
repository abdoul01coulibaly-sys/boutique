import { db } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/.test(id)) return new Response("Introuvable", { status: 404 });

  const image = await db.image.findUnique({ where: { id }, select: { data: true, mimeType: true } });
  if (!image) return new Response("Introuvable", { status: 404 });

  // Une photo ne change jamais : le CDN de Vercel la garde en cache, la base n'est lue qu'une fois.
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
