// Lance une commande avec DATABASE_URL et DATABASE_URL_UNPOOLED renseignées.
import { spawnSync } from "node:child_process";
import { resolveDbUrls } from "./db-url.mjs";

try { process.loadEnvFile?.(".env"); } catch {}

const { pooled, direct } = resolveDbUrls();
if (!pooled) {
  console.error(
    "\n✖ Aucune base PostgreSQL trouvée.\n" +
      "  Sur Vercel : onglet Storage → ajoutez une base (Prisma Postgres ou Neon), reliez-la au projet, puis Redeploy.\n" +
      "  En local : renseignez DATABASE_URL dans .env.\n",
  );
  process.exit(1);
}
const env = { ...process.env, DATABASE_URL: pooled, DATABASE_URL_UNPOOLED: direct };
const res = spawnSync(process.argv.slice(2).join(" "), { stdio: "inherit", shell: true, env });
process.exit(res.status ?? 1);
