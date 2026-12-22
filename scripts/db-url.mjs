// Trouve l'URL PostgreSQL quel que soit le fournisseur (Neon, Prisma Postgres, Supabase…),
// qui ne nomment pas tous leurs variables d'environnement de la même façon.
const isPg = (v) => typeof v === "string" && /^postgres(ql)?:\/\//.test(v);

function pick(names) {
  for (const n of names) if (isPg(process.env[n])) return process.env[n];
  return undefined;
}

export function resolveDbUrls() {
  const pooled = pick(["DATABASE_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL", "DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING"]);
  const direct = pick(["DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING", "DIRECT_URL", "POSTGRES_URL", "DATABASE_URL"]) ?? pooled;
  return { pooled, direct };
}
