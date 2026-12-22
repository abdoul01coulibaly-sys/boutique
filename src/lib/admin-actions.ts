"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { adminConfigProblem, checkPassword, createSession, destroySession, requireAdmin } from "./auth";
import { ORDER_STATUSES, toMinor } from "./config";
import { slugify } from "./slug";

export async function login(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const problem = adminConfigProblem();
  if (problem) return { error: problem };
  if (!checkPassword(String(formData.get("password") || ""))) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Mot de passe incorrect" };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/connexion");
}

/* ---------- Commandes ---------- */

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (!ORDER_STATUSES[status]) throw new Error("Statut inconnu");

  await db.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
    if (order.status === status) return;
    const delta = status === "annulee" ? 1 : order.status === "annulee" ? -1 : 0;
    if (delta !== 0) {
      for (const i of order.items) {
        if (i.variantId) {
          await tx.variant.update({ where: { id: i.variantId }, data: { stock: { increment: delta * i.quantity } } });
        }
      }
    }
    await tx.order.update({ where: { id }, data: { status } });
  });
  revalidatePath("/admin", "layout");
}

/* ---------- Catégories ---------- */

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) return;
  const slug = slugify(name);
  await db.category.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  await db.category.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/admin/categories");
}

/* ---------- Produits ---------- */

const productSchema = z.object({
  name: z.string().trim().min(2, "Nom requis"),
  description: z.string().trim().min(1, "Description requise"),
  price: z.string().refine((v) => Number(v.replace(",", ".")) > 0, "Prix invalide"),
  compareAt: z.string().optional(),
  categoryId: z.string().optional(),
  images: z.string().optional(),
  featured: z.boolean(),
  active: z.boolean(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        size: z.string().trim().min(1, "Taille requise"),
        color: z.string().trim().min(1, "Couleur requise"),
        stock: z.number().int().min(0),
        sku: z.string().trim().optional(),
      }),
    )
    .min(1, "Ajoutez au moins une déclinaison"),
});

export type ProductFormState = { error?: string };

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const id = (formData.get("id") as string) || null;
  let variants: unknown;
  try {
    variants = JSON.parse(String(formData.get("variants") || "[]"));
  } catch {
    return { error: "Déclinaisons illisibles" };
  }
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAt: (formData.get("compareAt") as string) || undefined,
    categoryId: (formData.get("categoryId") as string) || undefined,
    images: (formData.get("images") as string) || undefined,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
    variants,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const keys = new Set(d.variants.map((v) => `${v.size}|${v.color}`.toLowerCase()));
  if (keys.size !== d.variants.length) return { error: "Deux déclinaisons ont la même taille et la même couleur." };

  const images = (d.images ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const base = {
    name: d.name,
    description: d.description,
    price: toMinor(d.price),
    compareAt: d.compareAt && Number(d.compareAt.replace(",", ".")) > 0 ? toMinor(d.compareAt) : null,
    categoryId: d.categoryId ?? null,
    images: JSON.stringify(images),
    featured: d.featured,
    active: d.active,
  };

  try {
    await db.$transaction(async (tx) => {
      let productId = id;
      if (productId) {
        await tx.product.update({ where: { id: productId }, data: base });
      } else {
        let slug = slugify(d.name) || "produit";
        if (await tx.product.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
        productId = (await tx.product.create({ data: { ...base, slug } })).id;
      }

      const keepIds = d.variants.map((v) => v.id).filter(Boolean) as string[];
      await tx.variant.deleteMany({ where: { productId, id: { notIn: keepIds } } });
      for (const v of d.variants) {
        const data = { size: v.size, color: v.color, stock: v.stock, sku: v.sku || null };
        if (v.id) await tx.variant.update({ where: { id: v.id, productId }, data });
        else await tx.variant.create({ data: { ...data, productId } });
      }
    });
  } catch (e) {
    console.error(e);
    return { error: "Enregistrement impossible (référence SKU déjà utilisée ?)" };
  }

  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  await db.product.delete({ where: { id: String(formData.get("id")) } });
  revalidatePath("/", "layout");
  redirect("/admin/produits");
}
