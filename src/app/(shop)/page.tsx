/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { db } from "@/lib/db";
import { toCard } from "@/lib/products";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

const COLLECTIONS = [
  { slug: "montres", label: "Montres", img: "/photos/col-montres.jpg" },
  { slug: "bagues", label: "Bagues", img: "/photos/col-bagues.jpg" },
  { slug: "colliers", label: "Colliers", img: "/photos/col-colliers.jpg" },
  { slug: "bracelets", label: "Bracelets", img: "/photos/col-bracelets.jpg" },
  { slug: "boucles-d-oreilles", label: "Boucles d'oreilles", img: "/photos/col-boucles.jpg" },
];

const SERVICES = [
  { title: "Garantie", text: "Chaque pièce est garantie et accompagnée de son certificat." },
  { title: "Écrin offert", text: "Vos bijoux et montres sont livrés dans un écrin prêt à offrir." },
  { title: "Livraison sécurisée", text: "Envoi suivi et soigneusement emballé, jusqu'à votre porte." },
  { title: "Paiement simple", text: "Mobile Money, carte bancaire ou paiement à la livraison." },
];

export default async function Home() {
  const featured = await db.product.findMany({
    where: { active: true, featured: true },
    include: { variants: true, category: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <>
      {/* Grande image d'accueil */}
      <section className="relative isolate flex min-h-[78vh] items-center overflow-hidden bg-noir text-ivoire">
        <img src="/photos/hero.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-noir via-noir/70 to-transparent" />
        <div className="mx-auto w-full max-w-7xl px-6">
          <p className="surtitre">Haute bijouterie · Horlogerie</p>
          <h1 className="mt-6 max-w-2xl font-serif text-5xl font-medium leading-[1.05] sm:text-7xl">
            L&apos;art de <em className="text-or-clair">briller</em>, chaque jour
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-stone-300">
            Des montres et des bijoux d&apos;exception, choisis pour traverser le temps et sublimer chaque instant.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/boutique" className="btn-or">Découvrir les collections</Link>
            <Link href="/boutique?categorie=montres" className="px-2 py-3 text-xs uppercase tracking-[0.25em] text-stone-300 underline-offset-8 hover:underline">Les montres</Link>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="text-center">
          <p className="surtitre">Nos collections</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Un univers de précision et d&apos;éclat</h2>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">
          {COLLECTIONS.map((c, i) => (
            <Link key={c.slug} href={`/boutique?categorie=${c.slug}`} className={`group relative block overflow-hidden ${i === 0 ? "col-span-2 lg:col-span-1" : ""}`}>
              <div className={`${i === 0 ? "aspect-[16/10] lg:aspect-[3/4]" : "aspect-[3/4]"} overflow-hidden bg-sable`}>
                <img src={c.img} alt={c.label} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-transparent" />
              <p className="absolute inset-x-0 bottom-5 text-center font-serif text-2xl text-ivoire">{c.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Pièces mises en avant */}
      {featured.length > 0 && (
        <section className="bg-sable/60 py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center">
              <p className="surtitre">Sélection</p>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Pièces d&apos;exception</h2>
            </div>
            <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4">
              {featured.map((p) => <ProductCard key={p.id} p={toCard(p)} />)}
            </div>
            <div className="mt-14 text-center">
              <Link href="/boutique" className="btn">Voir toutes les pièces</Link>
            </div>
          </div>
        </section>
      )}

      {/* Éditorial */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <img src="/photos/editorial.jpg" alt="" className="aspect-[4/5] w-full object-cover" />
          <img src="/photos/editorial-2.jpg" alt="" className="mt-12 aspect-[4/5] w-full object-cover" />
        </div>
        <div>
          <p className="surtitre">Notre exigence</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Des pièces choisies une à une</h2>
          <p className="mt-6 leading-relaxed text-stone-600">
            Chaque montre et chaque bijou est sélectionné pour la qualité de ses matériaux, la finesse de ses finitions et
            l&apos;élégance de son dessin. Des créations faites pour être portées, offertes et transmises.
          </p>
          <Link href="/boutique" className="btn mt-10">Explorer la boutique</Link>
        </div>
      </section>

      {/* Services */}
      <section className="border-t border-stone-300/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <div key={s.title} className="text-center">
              <div className="mx-auto mb-4 h-px w-10 bg-or" />
              <p className="font-serif text-xl">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
