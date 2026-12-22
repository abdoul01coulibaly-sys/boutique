import { PrismaClient } from "@prisma/client";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { toMinor } from "../src/lib/config";

const db = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });
const IMG_DIR = join(__dirname, "..", "public", "produits");

// Illustrations SVG générées pour la démo (remplacez-les par vos photos)
const SHAPES: Record<string, string> = {
  robe: "M150 70 L190 70 L200 110 L240 330 L100 330 L140 110 Z",
  chemise: "M110 80 L150 65 L170 85 L190 65 L230 80 L265 140 L235 155 L225 135 L225 320 L115 320 L115 135 L105 155 L75 140 Z",
  pantalon: "M115 70 L225 70 L235 330 L185 330 L170 140 L155 330 L105 330 Z",
  sac: "M95 150 L245 150 L260 320 L80 320 Z M130 150 Q130 85 170 85 Q210 85 210 150",
  pull: "M115 80 Q170 105 225 80 L275 160 L245 175 L230 150 L230 320 L110 320 L110 150 L95 175 L65 160 Z",
  foulard: "M90 90 L250 90 L250 250 L90 250 Z M170 250 L150 330 M190 250 L200 330",
  veste: "M110 75 L150 65 L170 140 L190 65 L230 75 L270 150 L240 165 L230 145 L230 325 L110 325 L110 145 L100 165 L70 150 Z",
};

function svg(shape: string, bg: string, fg: string) {
  const path = SHAPES[shape];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 450"><rect width="340" height="450" fill="${bg}"/><g transform="translate(0,40)"><path d="${path}" fill="${fg}" stroke="${fg}" stroke-width="6" stroke-linejoin="round" fill-rule="evenodd"/></g></svg>`;
}

function writeIfMissing(file: string, content: string) {
  try {
    if (!existsSync(file)) writeFileSync(file, content);
  } catch {
    // Système de fichiers en lecture seule (ex. Vercel) : les images sont déjà dans le dépôt
  }
}

function image(name: string, shape: string, bg: string, fg: string) {
  writeIfMissing(join(IMG_DIR, `${name}.svg`), svg(shape, bg, fg));
  return `/produits/${name}.svg`;
}

const SIZES = ["XS", "S", "M", "L", "XL"];

async function main() {
  // --si-vide : ne fait rien si la boutique contient déjà des produits (utilisé à chaque déploiement)
  if (process.argv.includes("--si-vide") && (await db.product.count()) > 0) {
    console.log("Boutique déjà remplie : données de démo ignorées.");
    return;
  }
  try {
    mkdirSync(IMG_DIR, { recursive: true });
  } catch {}
  writeIfMissing(
    join(IMG_DIR, "hero.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#d9cbb8"/><circle cx="290" cy="130" r="80" fill="#c4ae92"/><g transform="translate(30,90)">${`<path d="${SHAPES.robe}" fill="#7a3e2e"/>`}</g></svg>`,
  );

  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await db.variant.deleteMany();
  await db.product.deleteMany();
  await db.category.deleteMany();

  const cats = Object.fromEntries(
    await Promise.all(
      [["Robes", "robes"], ["Hauts", "hauts"], ["Bas", "bas"], ["Accessoires", "accessoires"]].map(async ([name, slug]) => [
        slug,
        await db.category.create({ data: { name, slug } }),
      ]),
    ),
  );

  const products = [
    { name: "Robe Céleste", slug: "robe-celeste", cat: "robes", shape: "robe", price: "129", compareAt: "159", featured: true,
      desc: "Robe midi fluide en viscose certifiée, encolure en V et taille ajustable par un lien.\n\nLongueur : 115 cm en taille S. Lavage à 30 °C.",
      colors: [["Terracotta", "#f3e7dc", "#a8553a"], ["Nuit", "#e6e4ec", "#22284a"]] },
    { name: "Chemise Lin Atelier", slug: "chemise-lin-atelier", cat: "hauts", shape: "chemise", price: "89", featured: true,
      desc: "Chemise oversize en lin lavé, boutons en nacre. Une pièce respirante qui se patine joliment au fil des lavages.",
      colors: [["Blanc cassé", "#ece7df", "#f8f5ef"], ["Sauge", "#e4e8df", "#8a9a7b"]] },
    { name: "Pantalon Large Victoire", slug: "pantalon-large-victoire", cat: "bas", shape: "pantalon", price: "109", featured: true,
      desc: "Pantalon taille haute à jambe large, pinces devant, en laine mélangée. Poches italiennes.",
      colors: [["Camel", "#f1ebe2", "#b08a5a"], ["Noir", "#e8e6e3", "#1d1d1f"]] },
    { name: "Pull Douceur Mérinos", slug: "pull-douceur-merinos", cat: "hauts", shape: "pull", price: "119", featured: true,
      desc: "Pull col rond en laine mérinos extra-fine, maille légère et chaude. Ne gratte pas.",
      colors: [["Crème", "#f0ebe4", "#e5dccd"], ["Bordeaux", "#efe4e4", "#6d1f2c"]] },
    { name: "Veste Tailleur Élise", slug: "veste-tailleur-elise", cat: "hauts", shape: "veste", price: "189", featured: false,
      desc: "Veste croisée structurée, épaulettes légères, entièrement doublée.",
      colors: [["Gris chiné", "#ebebea", "#8e8e8c"]] },
    { name: "Sac Cabas Cuir", slug: "sac-cabas-cuir", cat: "accessoires", shape: "sac", price: "149", featured: true, oneSize: true,
      desc: "Grand cabas en cuir pleine fleur tanné végétal, poche intérieure zippée. Format A4.",
      colors: [["Cognac", "#f2e9df", "#9a5a2b"], ["Noir", "#e8e6e3", "#262626"]] },
    { name: "Foulard Soie Jardin", slug: "foulard-soie-jardin", cat: "accessoires", shape: "foulard", price: "59", compareAt: "75", featured: false, oneSize: true,
      desc: "Carré 90 × 90 cm en soie, ourlets roulottés main.",
      colors: [["Jardin", "#eef0e6", "#4f7a55"]] },
    { name: "Robe Chemise Brise", slug: "robe-chemise-brise", cat: "robes", shape: "robe", price: "99", featured: false,
      desc: "Robe chemise en popeline de coton bio, ceinture amovible.",
      colors: [["Rayé bleu", "#e5ecf3", "#5d7fa3"]] },
  ];

  let n = 0;
  for (const p of products) {
    const images = p.colors.map(([, bg, fg], i) => image(`${p.slug}-${i + 1}`, p.shape, bg, fg));
    const variants = p.colors.flatMap(([color]) =>
      (p.oneSize ? ["Unique"] : SIZES).map((size) => {
        n++;
        return { size, color, stock: n % 7 === 0 ? 0 : (n % 5) + 1, sku: `${p.slug.slice(0, 6).toUpperCase()}-${color.slice(0, 3).toUpperCase()}-${size}` };
      }),
    );
    await db.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.desc,
        price: toMinor(p.price),
        compareAt: p.compareAt ? toMinor(p.compareAt) : null,
        images: JSON.stringify(images),
        featured: p.featured,
        categoryId: cats[p.cat].id,
        variants: { create: variants },
      },
    });
  }
  console.log(`✓ ${products.length} produits créés`);
}

main().finally(() => db.$disconnect());
