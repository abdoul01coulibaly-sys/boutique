import "server-only";

export type MobileAccount = { operator: string; number: string };

/**
 * Numéros Mobile Money de la boutique, lus dans MOBILE_MONEY_NUMBERS :
 *   "Orange Money=+225 07 00 00 00 00; Wave=+225 05 00 00 00 00"
 */
export function mobileAccounts(): MobileAccount[] {
  return (process.env.MOBILE_MONEY_NUMBERS || "")
    .split(/[;\n]/)
    .map((entry) => {
      const i = entry.search(/[=:]/);
      if (i < 0) return null;
      const operator = entry.slice(0, i).trim();
      const number = entry.slice(i + 1).trim();
      return operator && number ? { operator, number } : null;
    })
    .filter((x): x is MobileAccount => x !== null);
}

export const transferEnabled = () => mobileAccounts().length > 0;

/** Nom du titulaire des comptes, affiché au client pour qu'il vérifie le destinataire. */
export const transferHolder = () => process.env.MOBILE_MONEY_HOLDER?.trim() || "";
