# Boutique en ligne : montres et bijoux

Application de vente en ligne complète, en français, avec devise configurable.

**Pile technique :** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · Prisma (PostgreSQL) · Stripe Checkout

## Fonctionnalités

**Côté client**
- Accueil avec coups de cœur et catégories
- Catalogue : filtre par catégorie, recherche, tri (nouveautés, prix, nom)
- Fiche produit : galerie, choix couleur et taille, stock en temps réel, prix barré en promo
- Panier persistant (dans le navigateur), livraison offerte au-delà d'un seuil
- Commande : paiement par transfert Mobile Money (sans intermédiaire), Mobile Money automatique via CinetPay, carte (Stripe) ou paiement à la livraison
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

## Mettre la boutique en ligne (Vercel + Neon, gratuit pour commencer)

1. **Créer un compte Vercel** sur vercel.com, avec « Continue with GitHub ».
2. **Importer le projet** : *Add New… → Project*, choisissez le dépôt `boutique`, puis **Import**.
   Ne cliquez pas encore sur *Deploy* : ouvrez **Environment Variables** et ajoutez :

   | Nom | Valeur |
   |---|---|
   | `ADMIN_PASSWORD` | votre mot de passe admin (10 caractères minimum) |
   | `SESSION_SECRET` | une longue suite de caractères aléatoires (32 ou plus) |
   | `NEXT_PUBLIC_SHOP_NAME` | le nom de votre boutique |
   | `NEXT_PUBLIC_CURRENCY` | `CAD`, `CHF`, `XOF`, `XAF`, `MAD`… |
   | `NEXT_PUBLIC_LOCALE` | `fr-CA`, `fr-CH`, `fr-SN`, `fr-CI`, `fr-CM`, `fr-MA`… |
   | `NEXT_PUBLIC_SHIPPING_FLAT` | frais de livraison, ex. `12` |
   | `NEXT_PUBLIC_FREE_SHIPPING_FROM` | seuil de livraison offerte, ex. `100` (`0` = jamais) |

   Lancez ensuite **Deploy**. Ce premier déploiement **échoue, c'est normal** : il n'y a pas encore de base de données.
3. **Ajouter la base de données** : sur l'écran *Optional Integrations*, cliquez sur **Add** à côté de **Prisma Postgres**. Sinon, passez par l'onglet **Storage → Create Database** (Prisma Postgres ou Neon).
   Choisissez la région la plus proche de vos clients, puis reliez la base au projet. L'application reconnaît toute seule les variables ajoutées par Vercel.
4. **Redéployer** : onglet **Deployments**, menu « ⋯ » du dernier déploiement, puis **Redeploy**.
   Le build crée les tables et charge les produits de démo, une seule fois, quand la base est vide.
5. Votre boutique est en ligne à l'adresse `https://<projet>.vercel.app`. L'administration se trouve sur `/admin`.

Ensuite, **chaque envoi sur la branche `main` de GitHub met le site à jour automatiquement.**

Pour utiliser votre propre nom de domaine : **Settings → Domains** dans Vercel.

> ⚠️ `npm run db:seed` **efface toutes les données** (produits et commandes) pour recharger la démo. Ne le lancez jamais sur la base de production.
> Pour retirer les produits de démo, supprimez-les depuis `/admin/produits`.

## Développement sur votre ordinateur

Il vous faut Node.js 20 ou plus récent et une base PostgreSQL : soit installée localement, soit une base Neon gratuite (copiez ses deux URL dans `.env`).

```bash
npm install
cp .env.example .env      # puis adaptez les valeurs
npm run setup             # crée les tables et charge les produits de démo
npm run dev
```

- Boutique : http://localhost:3000
- Administration : http://localhost:3000/admin (mot de passe : `ADMIN_PASSWORD` dans `.env`)

Après une modification de `prisma/schema.prisma`, lancez `npm run db:migrate` pour créer la migration correspondante. Elle sera appliquée automatiquement au prochain déploiement.

## Configuration (`.env`)

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SHOP_NAME` | Nom de la boutique |
| `NEXT_PUBLIC_CURRENCY` | Code de la devise : `CAD`, `CHF`, `XOF` (franc CFA BCEAO), `XAF` (franc CFA BEAC), `MAD`… |
| `NEXT_PUBLIC_LOCALE` | Format des prix et des dates : `fr-CA`, `fr-CH`, `fr-SN`, `fr-CM`, `fr-MA`… |
| `NEXT_PUBLIC_SHIPPING_FLAT` | Frais de livraison (ex. `12`) |
| `NEXT_PUBLIC_FREE_SHIPPING_FROM` | Seuil de livraison offerte (`0` pour le désactiver) |
| `DATABASE_URL` / `DATABASE_URL_UNPOOLED` | Connexion PostgreSQL (fournies par Neon) |
| `ADMIN_PASSWORD` / `SESSION_SECRET` | Accès à l'administration. En production, un mot de passe faible est refusé. |
| `MOBILE_MONEY_NUMBERS` | Vos numéros pour le paiement par transfert, ex. `Orange Money=+225 07…; Wave=+225 05…` |
| `MOBILE_MONEY_HOLDER` | Nom du titulaire affiché au client |
| `CINETPAY_API_KEY` / `CINETPAY_API_PASSWORD` | Paiement Mobile Money automatique (facultatif) |
| `CINETPAY_ENV` | `sandbox` (tests, par défaut) ou `production` (vrais paiements) |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Paiement par carte (facultatif) |

Les montants sont stockés en unités mineures (centimes) ; les devises sans décimales comme le franc CFA sont gérées automatiquement.
Changez la devise **avant** de saisir vos produits : les prix enregistrés ne sont pas convertis.

## Paiement par transfert Mobile Money (sans registre de commerce)

Le client envoie l'argent sur vos numéros Mobile Money personnels. Aucun intermédiaire, aucun document.

1. Sur Vercel, dans *Settings → Environment Variables*, ajoutez :
   - `MOBILE_MONEY_NUMBERS` = `Orange Money=+225 07 00 00 00 00; Wave=+225 05 00 00 00 00` (vos vrais numéros, séparés par `;`) ;
   - `MOBILE_MONEY_HOLDER` = le nom inscrit sur ces comptes, que le client verra au moment de payer.
2. **Redeploy.**

Déroulement :
- Le client choisit « Mobile Money » et valide sa commande. Le stock est réservé.
- La page de confirmation affiche le montant exact et vos numéros (bouton « Copier »). Le client envoie l'argent, puis saisit le numéro utilisé et la **référence du SMS**.
- Dans `/admin`, la commande affiche un encadré jaune avec l'opérateur, le numéro et la référence. **Vérifiez sur votre téléphone** que l'argent est bien arrivé, puis touchez **« ✓ Paiement reçu »**.
- Si l'argent n'arrive jamais, passez la commande en « Annulée » : le stock est libéré.

## Paiement Mobile Money automatique (CinetPay)

CinetPay regroupe Orange Money, MTN Mobile Money, Moov Money, Wave et la carte bancaire dans une seule page de paiement. Il fonctionne dans 15 pays d'Afrique : Côte d'Ivoire, Sénégal, Mali, Burkina Faso, Togo, Bénin, Niger, Cameroun, Gabon, Congo, RD Congo, Guinée, Tchad, Centrafrique et Guinée équatoriale.

1. Créez un compte marchand sur cinetpay.com. **Un compte correspond à un pays** : la devise de la boutique (`NEXT_PUBLIC_CURRENCY`) doit être celle de ce pays (XOF, XAF, GNF ou CDF).
2. Dans votre espace CinetPay, récupérez votre **clé API** (`api_key`) et votre **mot de passe API** (`api_password`).
3. Sur Vercel, dans *Settings → Environment Variables*, ajoutez `CINETPAY_API_KEY` et `CINETPAY_API_PASSWORD`. Ajoutez aussi `CINETPAY_ENV` avec la valeur `sandbox` pour tester, puis `production` pour encaisser réellement.
4. **Redeploy.** L'option « Mobile Money » apparaît alors à la commande et devient le choix par défaut.

Fonctionnement :
- La commande est créée et le stock réservé, puis le client est redirigé vers la page de paiement CinetPay.
- CinetPay prévient la boutique (`/api/cinetpay/notify`). La boutique **redemande toujours le statut à CinetPay** et n'utilise jamais le statut contenu dans la notification. Un paiement réussi passe la commande en « Payée ».
- Un paiement échoué ou expiré annule la commande et remet les articles en stock. Le panier du client est conservé pour qu'il puisse réessayer.

## Activer le paiement par carte (Stripe)

1. Créez un compte sur stripe.com et copiez la clé secrète (`sk_test_…`) dans `STRIPE_SECRET_KEY`.
2. En local, transférez les webhooks : `stripe listen --forward-to localhost:3000/api/stripe/webhook`, puis copiez le secret affiché (`whsec_…`) dans `STRIPE_WEBHOOK_SECRET`.
3. En production, ajoutez ces deux clés dans *Settings → Environment Variables* sur Vercel, puis créez dans Stripe un webhook vers `https://votre-domaine/api/stripe/webhook` avec les événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` et `checkout.session.expired`.

Sans clé Stripe, seul le paiement à la livraison est proposé.

## Photos de démonstration

Les photos de `public/photos/` proviennent d'Unsplash. Leur licence permet un usage gratuit, y compris commercial, sans obligation de citer l'auteur. Elles servent d'exemple : **remplacez-les par les photos de vos vrais articles**, car un client doit voir exactement ce qu'il achète.
Les produits de démonstration se suppriment depuis `/admin/produits`.

## Photos des produits

Dans l'administration, le bouton **« Ajouter des photos »** ouvre la photothèque ou l'appareil photo du téléphone.
Les photos sont réduites à 1600 px sur l'appareil avant l'envoi (rapide même en 3G/4G), puis stockées dans la base de données. Aucun service supplémentaire n'est à configurer.
Vercel les garde ensuite en cache : la base n'est lue qu'une fois par photo.

- La **première** photo est l'image principale. Les flèches ← → changent l'ordre, et ✕ retire une photo.
- Avec autant de photos que de couleurs, la n-ième photo s'affiche quand le client choisit la n-ième couleur.
- On peut aussi ajouter une image par son adresse web.

## Structure

```
prisma/schema.prisma         Modèle de données (produits, déclinaisons, commandes)
prisma/migrations/           Migrations SQL appliquées à chaque déploiement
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
- Paiement mobile (Orange Money, Wave, M-Pesa…) via un agrégateur comme CinetPay ou PayDunya
