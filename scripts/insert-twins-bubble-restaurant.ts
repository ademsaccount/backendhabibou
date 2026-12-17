/* Twins Bubble : création du commerce + 45 produits + upload des images
 * (Supabase Storage) en une seule passe. Idempotent : relançable sans dupliquer.
 *
 * Usage :
 *   npx tsx scripts/insert-twins-bubble-restaurant.ts
 */
import 'dotenv/config';
import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const RESTAURANT_NAME = 'Twins Bubble';
/* Assets du workspace : <racine>/twins-bubble/<fichier>.png */
const IMAGE_DIR = new URL('../../twins-bubble/', import.meta.url);
/* Chemin stable dans le bucket (upsert → fichier remplacé à chaque run). */
const STORAGE_DIR = 'products/twins-bubble';

type SeedItem = {
  name: string;
  price: number;
  dish_type: string;
  category: string;
  description: string;
  file: string;
};

const items: SeedItem[] = [
  // Yaourt glacé
  { name: 'Yaourt glacé duo', price: 7.5, dish_type: 'Yaourt glacé', category: 'Divers', description: 'Yaourt glacé maison, duo de parfums au choix', file: '01-yaourt-glace-duo.png' },
  { name: 'Yaourt glacé duo (2)', price: 7.5, dish_type: 'Yaourt glacé', category: 'Divers', description: 'Yaourt glacé maison, duo de parfums au choix', file: '02-yaourt-glace-duo-nom-tronque.png' },
  { name: 'Yaourt glacé duo fruits rouges pistache', price: 7.5, dish_type: 'Yaourt glacé', category: 'Divers', description: 'Yaourt glacé duo aux fruits rouges et à la pistache', file: '03-yaourt-glace-duo-fruits-rouges-pistache.png' },
  { name: 'Yaourt glacé caramel', price: 6, dish_type: 'Yaourt glacé', category: 'Divers', description: 'Yaourt glacé au caramel', file: '09-yaourt-glace-caramel.png' },
  // Bubble Waffle
  { name: 'Bubble Waffle Spécial', price: 12, dish_type: 'Bubble Waffle', category: 'Divers', description: 'Bubble waffle spécial de la maison, garni au choix', file: '04-bubble-waffle-spe-tronque.png' },
  { name: 'Bubble Waffle Chocolat', price: 12, dish_type: 'Bubble Waffle', category: 'Divers', description: 'Bubble waffle au chocolat', file: '13-bubble-waffle-chocolat.png' },
  { name: 'Bubble Waffle Fraise', price: 12, dish_type: 'Bubble Waffle', category: 'Divers', description: 'Bubble waffle à la fraise', file: '14-bubble-waffle-fraise.png' },
  { name: 'Bubble Waffle Kinder', price: 12, dish_type: 'Bubble Waffle', category: 'Divers', description: 'Bubble waffle Kinder', file: '15-bubble-waffle-kinder.png' },
  // Tiramisu
  { name: 'Tiramisu Brownies', price: 8.5, dish_type: 'Tiramisu', category: 'Divers', description: 'Tiramisu garni de brownies', file: '05-teramisuu-brownies.png' },
  { name: 'Tiramisu Classique', price: 8, dish_type: 'Tiramisu', category: 'Divers', description: 'Tiramisu classique au café', file: '06-teramisuu-classique.png' },
  // Boissons
  { name: 'Ice Coffee Caramel', price: 7, dish_type: 'Ice Coffee', category: 'Boisson', description: 'Café glacé au caramel', file: '07-ice-coffee-caramel.png' },
  { name: 'Mojito Classic', price: 7.5, dish_type: 'Mojito', category: 'Boisson', description: 'Mojito classique bien frais', file: '28-mojito-classic.png' },
  { name: 'Mojito Red', price: 8, dish_type: 'Mojito', category: 'Boisson', description: 'Mojito rouge fruité', file: '29-mojito-red.png' },
  { name: 'Mojito Blue', price: 8, dish_type: 'Mojito', category: 'Boisson', description: 'Mojito bleu rafraîchissant', file: '39-mojito-blue.png' },
  { name: 'Milkshake Framboise', price: 9, dish_type: 'Milkshake', category: 'Boisson', description: 'Milkshake à la framboise', file: '36-milkshake-framboise.png' },
  { name: 'Milkshake Nutella', price: 8.5, dish_type: 'Milkshake', category: 'Boisson', description: 'Milkshake au Nutella', file: '37-milkshake-nutella.png' },
  { name: 'Milkshake Oreo', price: 7.5, dish_type: 'Milkshake', category: 'Boisson', description: 'Milkshake aux biscuits Oreo', file: '38-milkshake-oreo.png' },
  // Kounafa
  { name: 'Kounafa Médium', price: 13, dish_type: 'Kounafa', category: 'Divers', description: 'Kounafa médium croustillante, garnie de fromage', file: '08-kounafa-medium.png' },
  // Boule et Boule
  { name: 'Boule et Boule Kinder (12 TND)', price: 12, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule Kinder format 12 TND', file: '10-boule-et-boule-kinder-12-tnd.png' },
  { name: 'Boule et Boule Kinder (16 TND)', price: 16, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule Kinder format 16 TND', file: '11-boule-et-boule-kinder-16-tnd.png' },
  { name: 'Boule et Boule Milka', price: 16.5, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule au chocolat Milka', file: '12-boule-et-boule-milka.png' },
  { name: 'Boule et Boule Bigarreau', price: 17.5, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule bigarreau', file: '18-boule-et-boule-bigarreau.png' },
  { name: 'Boule et Boule Fraise (16 TND)', price: 16, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule à la fraise format 16 TND', file: '19-boule-et-boule-fraise-16-tnd.png' },
  { name: 'Boule et Boule Fraise (16 TND) Bis', price: 16, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule à la fraise format 16 TND', file: '20-boule-et-boule-fraise-16-tnd-bis.png' },
  { name: 'Boule et Boule Fraise (12 TND)', price: 12, dish_type: 'Boule et Boule', category: 'Divers', description: 'Boule et boule à la fraise format 12 TND', file: '21-boule-et-boule-fraise-12-tnd.png' },
  // Crêpes sucrées
  { name: 'Crêpe Spéculoos', price: 9, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe à la pâte spéculoos', file: '16-crepe-speculoos.png' },
  { name: 'Crêpe Twins', price: 15, dish_type: 'Crêpe', category: 'Divers', description: 'La crêpe signature de la maison', file: '17-crepe-twins.png' },
  { name: 'Crêpe Framboise', price: 13, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe à la framboise', file: '22-crepe-framboise.png' },
  { name: 'Crêpe Milka', price: 10, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe au chocolat Milka', file: '23-crepe-milka.png' },
  { name: 'Crêpe Mistral', price: 7.3, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe Mistral', file: '24-crepe-mistral.png' },
  { name: 'Crêpe Raffaello', price: 15, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe à la Raffaello', file: '25-crepe-raffaello.png' },
  { name: 'Crêpe Snickers Chocolat', price: 9, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe Snickers au chocolat', file: '27-crepe-snickers-chocolat.png' },
  { name: 'Crêpe Dubaï', price: 20, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe Dubaï au pistache', file: '32-crepe-dubai.png' },
  { name: 'Crêpe Ferrero Suprême', price: 14.5, dish_type: 'Crêpe', category: 'Divers', description: 'Crêpe Ferrero', file: '33-crepe-ferrero-sup.png' },
  // Crêpes salées
  { name: 'Crêpe Salé Neptune', price: 8, dish_type: 'Crêpe Salée', category: 'Divers', description: 'Crêpe salée Neptune', file: '26-crepe-sale-neptune.png' },
  { name: 'Crêpe Salé Neptune (Bis)', price: 8, dish_type: 'Crêpe Salée', category: 'Divers', description: 'Crêpe salée Neptune', file: '31-crep-sale-neptune.png' },
  // Brownie
  { name: 'Brownie Dubaï', price: 16, dish_type: 'Brownie', category: 'Divers', description: 'Brownie Dubaï au pistache', file: '30-brownie-dubai.png' },
  // Saint-Sebastian
  { name: 'Saint-Sebastian', price: 9, dish_type: 'Saint-Sebastian', category: 'Divers', description: 'Gâteau Saint-Sebastian caramélisé', file: '34-saint-sebastian.png' },
  { name: 'Saint-Sebastian Pistache', price: 12, dish_type: 'Saint-Sebastian', category: 'Divers', description: 'Gâteau Saint-Sebastian à la pistache', file: '35-saint-sebastian-pistache.png' },
  // Cheesecake
  { name: 'Cheesecake Framboise', price: 9, dish_type: 'Cheesecake', category: 'Divers', description: 'Cheesecake à la framboise', file: '40-chessecake-framboise.png' },
  { name: 'Cheesecake Kinder', price: 12, dish_type: 'Cheesecake', category: 'Divers', description: 'Cheesecake Kinder', file: '41-chessecake-kinder-12-tnd.png' },
  { name: 'Cheesecake Kinder Bueno', price: 12, dish_type: 'Cheesecake', category: 'Divers', description: 'Cheesecake Kinder Bueno', file: '42-chessecake-kinder-bueno-12-tnd.png' },
  { name: 'Cheesecake Oreo', price: 9, dish_type: 'Cheesecake', category: 'Divers', description: 'Cheesecake aux biscuits Oreo', file: '43-chessecake-oreo.png' },
  { name: 'Cheesecake Spéculoos', price: 9, dish_type: 'Cheesecake', category: 'Divers', description: 'Cheesecake spéculoos', file: '44-chessecake-speculoos.png' },
  // Jwajem
  { name: 'Jwajem Twins', price: 14, dish_type: 'Jwajem', category: 'Divers', description: 'Jwajem de la maison', file: '45-jwajem-twins.png' },
];

function supabaseFromEnv() {
  const url = process.env.SUPABASE_URL ?? '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'habichou';
  if (!url || !key) return null;
  return { client: createClient(url, key, { auth: { persistSession: false } }), bucket };
}

async function main() {
  console.log(`Adding ${RESTAURANT_NAME}...\n`);

  // --- Restaurant (idempotent) ---
  let restaurant = await prisma.restaurant.findFirst({ where: { name: RESTAURANT_NAME } });
  if (!restaurant) {
    restaurant = await prisma.restaurant.create({
      data: {
        name: RESTAURANT_NAME,
        category: 'snack',
        description: 'Yaourt glacé, bubble waffle, crêpes, milkshakes et desserts',
        logo_url: null,
        cover_url: null,
        address: 'Tunis, Tunisia',
        latitude: 36.8065,
        longitude: 10.1815,
        is_open: true,
        rating: 0,
        opening_hours: { open: '10:00', close: '23:00' },
      },
    });
    console.log('Created restaurant:', restaurant.id, restaurant.name);
  } else {
    console.log('Restaurant already exists:', restaurant.id);
  }

  // --- Upload des images (best effort : sans creds Supabase, on continue sans images) ---
  const supabase = supabaseFromEnv();
  if (!supabase) {
    console.warn('\n⚠ SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY absents — produits créés SANS images.');
  }

  const uploadedUrls = new Map<string, string>();
  if (supabase) {
    let ok = 0;
    let ko = 0;
    for (const item of items) {
      const localPath = new URL(item.file, IMAGE_DIR);
      if (!existsSync(localPath)) {
        console.warn(`⚠ Image introuvable : ${item.file}`);
        ko++;
        continue;
      }
      const buffer = readFileSync(localPath);
      const storagePath = `${STORAGE_DIR}/${item.file}`;
      const { error } = await supabase.client.storage
        .from(supabase.bucket)
        .upload(storagePath, buffer, { contentType: 'image/png', upsert: true });
      if (error) {
        console.warn(`⚠ Upload KO ${item.file} : ${error.message}`);
        ko++;
        continue;
      }
      const { data } = await supabase.client.storage.from(supabase.bucket).getPublicUrl(storagePath);
      // Cache-buster : l'URL change à chaque run → les clients rechargent la version nette.
      uploadedUrls.set(item.file, `${data.publicUrl}?v=${Date.now()}`);
      ok++;
    }
    console.log(`\nImages uploadées : ${ok} ok / ${ko} en échec / ${items.length} au total`);
  }

  // --- Produits (create ou update par nom) ---
  console.log(`\nCreating/updating ${items.length} products...\n`);
  let created = 0;
  let updated = 0;

  for (const item of items) {
    const image_url = uploadedUrls.get(item.file) ?? null;
    const existing = await prisma.product.findFirst({
      where: { restaurant_id: restaurant.id, name: item.name },
      select: { id: true },
    });

    const data = {
      price: item.price,
      category: item.category,
      dish_type: item.dish_type,
      description: item.description,
      is_available: true,
      ...(image_url ? { image_url } : {}),
    };

    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data });
      updated++;
      console.log(`✏️  Updated: ${item.name} (${item.price} DT)`);
    } else {
      await prisma.product.create({
        data: { restaurant_id: restaurant.id, name: item.name, ...data, image_url },
      });
      created++;
      console.log(`✅ Created: ${item.name} (${item.price} DT)`);
    }
  }

  console.log(`\n✅ ${RESTAURANT_NAME} ready — ${created} créé(s), ${updated} mis à jour.`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
