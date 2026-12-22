# Boutique en ligne : mode et accessoires

Application de vente en ligne complète, en français, avec devise configurable.

**Pile technique :** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Prisma (SQLite en local) · Stripe Checkout

![Accueil](docs/captures/accueil.png)

## Fonctionnalités

**Côté client**
- Accueil avec coups de cœur et catégories
- Catalogue : filtre par catégorie, recherche, tri (nouveautés, prix, nom)
- Fiche produit : galerie, choix couleur et taille, stock en temps réel, prix barré en promo
- Panier persistant (dans le navigateur), livraison offerte au-delà d'un seuil
- Commande : paiement par carte (Stripe) ou à la livraison
- Page de confirmation de commande

**Côté administration (`/admin`)**
- Tableau de bord : chiffre d'affaires sur 30 jours, commandes à traiter, alertes de stock faible
- Commandes : filtre par statut, recherche, changement de statut (en attente, payée, expédiée, livrée, annulée)
- Produits : création et modification, déclinaisons taille × couleur avec stock et SKU, génération rapide des tailles
- Catégories

**Fiabilité**
- Prix et stock toujours recalculés côté serveur, jamais repris du panier
- Stock décrémenté dans une transaction : impossible de survendre
- Une commande annulée (par l'admin, ou une session Stripe expirée ou échouée) remet ses articles en stock
- Webhook Stripe signé pour valider les paiements

## Démarrage

```bash
npm install
cp .env.example .env      # puis adaptez les valeurs
npm run setup             # crée la base et charge les produits de démo
npm run dev
```

- Boutique : http://localhost:3000
- Administration : http://localhost:3000/admin (mot de passe : `ADMIN_PASSWORD` dans `.env`)

## Configuration (`.env`)

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SHOP_NAME` | Nom de la boutique |
| `NEXT_PUBLIC_CURRENCY` | Code de la devise : `CAD`, `CHF`, `XOF` (franc CFA BCEAO), `XAF` (franc CFA BEAC), `MAD`… |
| `NEXT_PUBLIC_LOCALE` | Format des prix et des dates : `fr-CA`, `fr-CH`, `fr-SN`, `fr-CM`, `fr-MA`… |
| `NEXT_PUBLIC_SHIPPING_FLAT` | Frais de livraison (ex. `12`) |
| `NEXT_PUBLIC_FREE_SHIPPING_FROM` | Seuil de livraison offerte (`0` pour le désactiver) |
| `ADMIN_PASSWORD` / `SESSION_SECRET` | Accès à l'administration (**à changer**) |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Paiement par carte (facultatif) |

Les montants sont stockés en unités mineures (centimes) ; les devises sans décimales comme le franc CFA sont gérées automatiquement.
Changez la devise **avant** de saisir vos produits : les prix enregistrés ne sont pas convertis.

## Activer le paiement par carte (Stripe)

1. Créez un compte sur stripe.com et copiez la clé secrète (`sk_test_…`) dans `STRIPE_SECRET_KEY`.
2. En local, transférez les webhooks : `stripe listen --forward-to localhost:3000/api/stripe/webhook`, puis copiez le secret affiché (`whsec_…`) dans `STRIPE_WEBHOOK_SECRET`.
3. En production, créez un webhook vers `https://votre-domaine/api/stripe/webhook` avec les événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` et `checkout.session.expired`.

Sans clé Stripe, seul le paiement à la livraison est proposé.

## Mise en production

- **Base de données :** SQLite convient pour un seul serveur (VPS). Sur Vercel ou un autre hébergeur sans disque persistant, passez à PostgreSQL : mettez `provider = "postgresql"` dans `prisma/schema.prisma`, renseignez `DATABASE_URL`, puis lancez `npx prisma db push`.
- **Images :** les produits utilisent des URL d'images. Hébergez vos photos (Cloudinary, S3, ou le dossier `public/`) et collez les liens dans l'administration. Si vous mettez autant d'images que de couleurs, la n-ième image s'affiche quand on choisit la n-ième couleur.
- Renseignez `NEXT_PUBLIC_SITE_URL` avec votre vrai domaine.

## Structure

```
prisma/schema.prisma         Modèle de données (produits, déclinaisons, commandes)
prisma/seed.ts               Produits de démonstration
src/app/(shop)/              Pages de la boutique
src/app/admin/               Administration
src/app/api/stripe/webhook/  Confirmation des paiements
src/lib/checkout.ts          Création de commande (validation, stock, Stripe)
src/lib/admin-actions.ts     Actions de l'administration
src/lib/config.ts            Devise, prix, livraison, statuts
```

## Pistes d'évolution

- E-mails de confirmation (Resend, Postmark…)
- Comptes clients et historique des commandes
- Codes promo
- Envoi d'images depuis l'administration
- Paiement mobile (Orange Money, Wave, M-Pesa…) via un agrégateur comme CinetPay ou PayDunya
