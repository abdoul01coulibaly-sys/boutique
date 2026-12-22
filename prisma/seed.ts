import { PrismaClient } from "@prisma/client";
import { CURRENCY, toMinor } from "../src/lib/config";

const db = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

// Anciens produits de démonstration (vêtements), remplacés par la démo montres et bijoux
const LEGACY_SLUGS = [
  "robe-celeste", "chemise-lin-atelier", "pantalon-large-victoire", "pull-douceur-merinos",
  "veste-tailleur-elise", "sac-cabas-cuir", "foulard-soie-jardin", "robe-chemise-brise",
];
const LEGACY_CATEGORIES = ["robes", "hauts", "bas", "accessoires"];

const CATEGORIES = [
  ["Montres", "montres"],
  ["Bagues", "bagues"],
  ["Colliers", "colliers"],
  ["Bracelets", "bracelets"],
  ["Boucles d'oreilles", "boucles-d-oreilles"],
] as const;

/** Prix de référence en francs CFA, convertis grossièrement pour les autres devises. */
function price(fcfa: number) {
  if (["XOF", "XAF"].includes(CURRENCY)) return toMinor(fcfa);
  return toMinor(Math.round(fcfa / 655 / 5) * 5); // ≈ euros, arrondi à 5
}

const RING = ["50", "52", "54", "56", "58"];
type V = { finition: string; tailles?: string[]; stock: number };

const PRODUCTS: {
  name: string; slug: string; cat: string; fcfa: number; compare?: number; featured?: boolean;
  photos: string[]; desc: string; variants: V[];
}[] = [
  { name: "Montre Éclipse", slug: "montre-eclipse", cat: "montres", fcfa: 89000, featured: true,
    photos: ["montre-eclipse"],
    desc: "Boîtier fin en acier finition or rose, cadran blanc épuré aux index bâtons et bracelet en cuir taupe.\n\nMouvement à quartz · Diamètre 38 mm · Étanche 3 ATM.",
    variants: [{ finition: "Or rose", stock: 4 }, { finition: "Argent", stock: 2 }] },
  { name: "Montre Prestige Or", slug: "montre-prestige-or", cat: "montres", fcfa: 245000, featured: true,
    photos: ["montre-prestige"],
    desc: "Une montre habillée au bracelet métallique doré, cadran champagne et lunette polie. L'accessoire des grandes occasions.\n\nMouvement automatique · Diamètre 40 mm · Verre saphir.",
    variants: [{ finition: "Or jaune", stock: 3 }] },
  { name: "Bague Solitaire Halo", slug: "bague-solitaire-halo", cat: "bagues", fcfa: 175000, featured: true,
    photos: ["bague-solitaire"],
    desc: "Un solitaire serti au cœur d'un halo de pierres, monté sur un anneau ajouré pavé. Le classique de la demande en mariage.",
    variants: [{ finition: "Or blanc", tailles: RING, stock: 2 }, { finition: "Or rose", tailles: RING, stock: 1 }] },
  { name: "Bague Fleur d'Améthyste", slug: "bague-fleur-amethyste", cat: "bagues", fcfa: 139000, featured: true,
    photos: ["bague-fleur"],
    desc: "Six pétales d'améthystes et de citrines en taille poire, soulignés d'un pavage scintillant. Une bague cocktail lumineuse.",
    variants: [{ finition: "Or blanc", tailles: RING, stock: 1 }] },
  { name: "Bague Saphir Rose", slug: "bague-saphir-rose", cat: "bagues", fcfa: 159000, featured: true,
    photos: ["bague-saphir-rose"],
    desc: "Un saphir rose de taille coussin, entouré d'un halo et posé sur un anneau fin pavé.",
    variants: [{ finition: "Or rose", tailles: RING, stock: 2 }] },
  { name: "Collier Émeraude", slug: "collier-emeraude", cat: "colliers", fcfa: 98000, compare: 115000, featured: true,
    photos: ["collier-emeraude", "collier-emeraude-2"],
    desc: "Une pierre verte facettée de forme octogonale, sertie clos sur une fine chaîne dorée.\n\nLongueur réglable 42 à 45 cm.",
    variants: [{ finition: "Or jaune", stock: 3 }] },
  { name: "Collier Perles d'Orient", slug: "collier-perles-orient", cat: "colliers", fcfa: 120000,
    photos: ["collier-perles"],
    desc: "Un rang de perles de culture blanches au lustre délicat, fermoir orné. Livré dans son écrin.",
    variants: [{ finition: "Argent", stock: 2 }] },
  { name: "Pendentif Cœur Diamanté", slug: "pendentif-coeur-diamante", cat: "colliers", fcfa: 79000,
    photos: ["pendentif-coeur"],
    desc: "Un cœur ajouré entièrement pavé, sur chaîne forçat. Le cadeau qui dit tout.",
    variants: [{ finition: "Or blanc", stock: 4 }] },
  { name: "Pendentif Perle", slug: "pendentif-perle", cat: "colliers", fcfa: 45000,
    photos: ["pendentif-perle"],
    desc: "Une perle d'eau douce suspendue à une chaîne très fine. Minimaliste, à porter tous les jours.",
    variants: [{ finition: "Or jaune", stock: 6 }] },
  { name: "Bracelet Rivière", slug: "bracelet-riviere", cat: "bracelets", fcfa: 210000, featured: true,
    photos: ["bracelet-riviere"],
    desc: "Des maillons ovales entrelacés et entièrement sertis, pour un éclat continu autour du poignet.",
    variants: [{ finition: "Or blanc", stock: 1 }] },
  { name: "Bracelet Entrelacs", slug: "bracelet-entrelacs", cat: "bracelets", fcfa: 65000,
    photos: ["bracelet-entrelacs"],
    desc: "Un jonc souple aux motifs entrelacés pavés de pierres, dans une chaude finition or rose.",
    variants: [{ finition: "Or rose", stock: 3 }] },
  { name: "Bracelet Chaîne Fine", slug: "bracelet-chaine-fine", cat: "bracelets", fcfa: 35000,
    photos: ["bracelet-chaine"],
    desc: "Une chaîne délicate ponctuée d'un petit motif, à superposer ou à porter seule.",
    variants: [{ finition: "Or jaune", stock: 8 }] },
  { name: "Créoles Torsadées", slug: "creoles-torsadees", cat: "boucles-d-oreilles", fcfa: 48000, featured: true,
    photos: ["creoles", "creoles-2"],
    desc: "Des créoles généreuses au maillon torsadé, légères à porter. Fermoir à charnière.",
    variants: [{ finition: "Or jaune", stock: 5 }] },
  { name: "Pendants Saphir", slug: "pendants-saphir", cat: "boucles-d-oreilles", fcfa: 135000,
    photos: ["pendants-saphir"],
    desc: "Des pendants architecturés : un saphir bleu taille poire encadré de baguettes et de brillants.",
    variants: [{ finition: "Or blanc", stock: 1 }] },
  { name: "Puces Rosace", slug: "puces-rosace", cat: "boucles-d-oreilles", fcfa: 55000,
    photos: ["puces-or"],
    desc: "Des puces en forme de rosace, une pierre centrale entourée de petits brillants sur monture dorée.",
    variants: [{ finition: "Or jaune", stock: 4 }] },
];

async function removeLegacyDemo() {
  const legacy = await db.product.findMany({ where: { slug: { in: LEGACY_SLUGS } }, select: { id: true, images: true } });
  // On ne supprime que les produits restés tels quels (aucune photo envoyée par la boutique)
  const untouched = legacy.filter((p) => !p.images.includes("/api/images/")).map((p) => p.id);
  if (untouched.length) {
    await db.product.deleteMany({ where: { id: { in: untouched } } });
    console.log(`✓ ${untouched.length} ancien(s) produit(s) de démonstration retiré(s)`);
  }
  await db.category.deleteMany({ where: { slug: { in: LEGACY_CATEGORIES }, products: { none: {} } } });
  return untouched.length;
}

async function createDemo() {
  const cats: Record<string, string> = {};
  for (const [name, slug] of CATEGORIES) {
    cats[slug] = (await db.category.upsert({ where: { slug }, update: {}, create: { name, slug } })).id;
  }
  for (const p of PRODUCTS) {
    if (await db.product.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue;
    await db.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.desc,
        price: price(p.fcfa),
        compareAt: p.compare ? price(p.compare) : null,
        images: JSON.stringify(p.photos.map((f) => `/photos/${f}.jpg`)),
        featured: Boolean(p.featured),
        categoryId: cats[p.cat],
        variants: {
          create: p.variants.flatMap((v) =>
            (v.tailles ?? ["Unique"]).map((size) => ({ size, color: v.finition, stock: v.stock })),
          ),
        },
      },
    });
  }
  console.log(`✓ ${PRODUCTS.length} produits de démonstration créés`);
}

async function main() {
  const ifEmpty = process.argv.includes("--si-vide");
  if (ifEmpty) {
    // Utilisé à chaque déploiement : ne touche jamais aux produits de la boutique
    const replaced = await removeLegacyDemo();
    // La démo est (re)chargée si la boutique est vide ou si l'ancienne démo vient d'être retirée
    if (replaced === 0 && (await db.product.count()) > 0) {
      console.log("Boutique déjà remplie : données de démo ignorées.");
      return;
    }
  } else {
    // npm run db:seed : remise à zéro complète
    await db.orderItem.deleteMany();
    await db.order.deleteMany();
    await db.variant.deleteMany();
    await db.product.deleteMany();
    await db.category.deleteMany();
  }
  await createDemo();
}

main().finally(() => db.$disconnect());
