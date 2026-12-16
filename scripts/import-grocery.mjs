/* Import final du catalogue épicerie → base (Marché Frais).
 *
 * 1. Supprime les 14 produits TEST du Marché Frais (et les order_items qui
 *    les référencent — la FK Product→OrderItem n'a pas de onDelete, donc
 *    RESTRICT : la suppression échouerait sinon). Les commandes sont gardées.
 * 2. Téléverse les 209 photos dans le bucket Supabase (products/).
 * 3. Insère les 210 produits avec leurs prix et catégories canoniques.
 *
 * Donnée d'entrée : matched.json (généré par plan/match-images.cjs).
 *
 * Usage :
 *   node scripts/import-grocery.mjs           # aperçu (dry-run)
 *   node scripts/import-grocery.mjs --apply   # exécution réelle
 */
import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

const APPLY = process.argv.includes('--apply');
const RESTO_ID = 'seed-resto-3';
const MATCHED = 'C:/Users/adems/.opencode/plan/matched.json';
const IMG_DIR = 'C:/delivery dev/product with prices/products images';

/* .env du backend lu à la main (première '=' par ligne). */
const envText = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const envs = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((line) => line.includes('=') && !line.trim().startsWith('#'))
    .map((line) => [line.slice(0, line.indexOf('=')).trim(), line.slice(line.indexOf('=') + 1).trim()]),
);
const supabaseUrl = envs.SUPABASE_URL ?? '';
const supabaseKey = envs.SUPABASE_SERVICE_ROLE_KEY ?? '';
const bucket = envs.SUPABASE_STORAGE_BUCKET || 'habichou';
if (!supabaseUrl || !supabaseKey) {
  console.error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY absents du .env — upload impossible.');
  process.exit(1);
}

/* Catégories CANONIQUES (sudo_habichou/src/lib/groceryTypes.ts). */
const CANON = new Set([
  'Épicerie', 'Sauces', 'Yougourts', 'Pastas', 'Conserves', 'Frais', 'Boissons',
  'Boulangerie', 'Fruits', 'Légumes', 'Snacks', 'Entretien', 'Petit-déjeuner',
]);

const clean = (s) => String(s ?? '').replace(/^[—-]+$/, '').trim();

const rows = JSON.parse(readFileSync(MATCHED, 'utf8'));

/* Nom affiché : nom + poids ; la marque n'est ajoutée que si le nom reste
 * encore ambigu (ananas/orange/pomme : DIVA vs DELICE — tous en 1 L). */
function baseName(r) {
  let n = r.name.trim();
  const w = clean(r.weight);
  if (w && !n.toLowerCase().includes(w.toLowerCase())) n += ` ${w}`;
  return n;
}
const counts = new Map();
for (const r of rows) counts.set(baseName(r).toLowerCase(), (counts.get(baseName(r).toLowerCase()) ?? 0) + 1);
function displayName(r) {
  let n = baseName(r);
  if (counts.get(n.toLowerCase()) > 1) {
    const b = clean(r.brand);
    if (b && !n.toLowerCase().includes(b.toLowerCase())) n += ` ${b}`;
  }
  return n;
}

const seen = new Set();
const products = rows.map((r) => {
  const name = displayName(r);
  const key = name.toLowerCase();
  if (seen.has(key)) throw new Error(`Nom dupliqué après composition : ${name}`);
  seen.add(key);
  if (!r.category || !CANON.has(r.category)) throw new Error(`Catégorie non canonique pour "${name}" : ${r.category}`);
  if (!(r.price > 0)) throw new Error(`Prix invalide pour "${name}" : ${r.price}`);
  const imgPath = r.image ? `products/${r.image}` : null;
  if (imgPath && !existsSync(`${IMG_DIR}/${r.image}`)) throw new Error(`Fichier image absent : ${r.image}`);
  const desc = [clean(r.brand), clean(r.weight)].filter(Boolean).join(' · ') || null;
  return { name, price: r.price, category: r.category, description: desc, image_url: null, imgPath };
});

console.log(`Produits à importer : ${products.length}`);
console.log(`Avec photo         : ${products.filter((p) => p.imgPath).length}`);
console.log(`Sans photo         : ${products.filter((p) => !p.imgPath).length}`);
console.log(`Photos uniques     : ${new Set(products.map((p) => p.imgPath).filter(Boolean)).size}`);
const byCat = {};
for (const p of products) byCat[p.category] = (byCat[p.category] ?? 0) + 1;
console.log('\nPar catégorie :', JSON.stringify(byCat, null, 2));

const prisma = new PrismaClient();
const existing = await prisma.product.findMany({
  where: { restaurant_id: RESTO_ID },
  select: { id: true, name: true },
});
const existingIds = existing.map((p) => p.id);
const linked = existingIds.length
  ? await prisma.orderItem.count({ where: { product_id: { in: existingIds } } })
  : 0;
console.log(`\nProduits test à supprimer : ${existing.length} (order_items liés : ${linked})`);
console.log(`Commandes impactées (lignes seulement) : ${linked} order_item(s) — les commandes sont conservées.`);

if (!APPLY) {
  console.log('\nDry-run : rien écrit. Relancez avec --apply pour tout exécuter.');
  await prisma.$disconnect();
  process.exit(0);
}

/* --- 1. Suppression des produits test + leurs order_items ------------- */
if (linked > 0) {
  const del = await prisma.orderItem.deleteMany({ where: { product_id: { in: existingIds } } });
  console.log(`\norder_items supprimés : ${del.count}`);
}
const delProducts = await prisma.product.deleteMany({ where: { restaurant_id: RESTO_ID } });
console.log(`Produits test supprimés : ${delProducts.count}`);

/* --- 2. Upload des photos -------------------------------------------- */
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
const urls = new Map(); // imgPath -> publicUrl
const paths = [...new Set(products.map((p) => p.imgPath).filter(Boolean))];
let done = 0;
for (const imgPath of paths) {
  const file = imgPath.replace(/^products\//, '');
  const buffer = readFileSync(`${IMG_DIR}/${file}`);
  const { error } = await supabase.storage
    .from(bucket)
    .upload(imgPath, buffer, { contentType: 'image/png', upsert: true });
  if (error) {
    console.error(`Echec d'upload ${file} : ${error.message}`);
    await prisma.$disconnect();
    process.exit(1);
  }
  const { data } = await supabase.storage.from(bucket).getPublicUrl(imgPath);
  /* Cache-buster : URL neuve à chaque run → rechargement côté client. */
  urls.set(imgPath, `${data.publicUrl}?v=${Date.now()}`);
  done += 1;
  if (done % 25 === 0) console.log(`  upload ${done}/${paths.length}`);
}
console.log(`Upload terminé : ${urls.size}/${paths.length} photos`);

/* --- 3. Insertion ----------------------------------------------------- */
const created = await prisma.product.createMany({
  data: products.map((p) => ({
    restaurant_id: RESTO_ID,
    name: p.name,
    description: p.description,
    price: p.price,
    category: p.category,
    image_url: p.imgPath ? urls.get(p.imgPath) : null,
    is_available: true,
  })),
});
console.log(`\nProduits insérés : ${created.count}`);

const verify = await prisma.product.findMany({
  where: { restaurant_id: RESTO_ID },
  select: { id: true, name: true, category: true, image_url: true },
});
console.log(`Vérification : ${verify.length} produits en base`);
console.log(`  avec image : ${verify.filter((v) => v.image_url).length}`);
console.log(`  sans image : ${verify.filter((v) => !v.image_url).length}`);
const cats = [...new Set(verify.map((v) => v.category))].sort();
console.log(`  catégories : ${cats.join(', ')}`);
const badCat = cats.filter((c) => !CANON.has(c));
if (badCat.length) console.log(`  !! hors liste canonique : ${badCat.join(', ')}`);

await prisma.$disconnect();
