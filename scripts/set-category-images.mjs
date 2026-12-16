/* Photos plats (assets sudo_habichou) → produits correspondants en base.
 *
 * Chaque entrée liste l'asset, le chemin stable dans le bucket Supabase et un
 * test de rapprochement sur le NOM du produit et/ou sa catégorie (fr, insensible
 * casse/accents). Seuls les produits SANS photo réelle sont touchés : on garde
 * les images déjà téléversées par le commerce et on remplace seulement le vide
 * ou le placeholder picsum.photos.
 *
 * Usage :
 *   node scripts/set-category-images.mjs           # aperçu des rapprochements
 *   node scripts/set-category-images.mjs --apply   # upload + écriture en base
 */
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

const APPLY = process.argv.includes('--apply');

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

/** minuscules + accents retirés + espaces/dashes réduits. */
function normalize(value) {
  return (value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s\-_''.]+/g, ' ')
    .trim();
}
/** true si la catégorie du produit vaut `cat` (dish_type puis category). */
function catIs(product, cat) {
  return normalize(product.dish_type ?? product.category) === normalize(cat);
}
/** true si le nom du produit contient `word`. */
function nameHas(product, word) {
  return normalize(product.name).includes(normalize(word));
}
/** Une photo déjà téléversée (Supabase Storage) est conservée telle quelle. */
function hasRealPhoto(product) {
  return Boolean(product.image_url) && product.image_url.includes('/storage/');
}

/* Un asset = un « type » de plat ; le test porte sur nom et/ou catégorie.
 * `bagette farcie` couvre aussi les « Baguette Escalope / Cordon Bleu » (mêmes
 * baguettes) ; `tacos` couvre l'orthographe « takos » de Resto R17. */
const IMAGES = [
  {
    file: 'bagette farcie.jpeg',
    storagePath: 'products/baguette-farcie.jpg',
    match: (p) => nameHas(p, 'baguette'),
  },
  {
    file: 'burer.jpg',
    storagePath: 'products/burger.jpg',
    /* « burger » en catégorie, ou dans le nom — sauf l'article de grande
     * surface « Fromage … HAMBURGER » (catégorie Frais). */
    match: (p) => catIs(p, 'burger') || (nameHas(p, 'burger') && !catIs(p, 'frais')),
  },
  {
    file: 'cornet.png',
    storagePath: 'products/cornet.png',
    match: (p) => catIs(p, 'cornet') || nameHas(p, 'cornet'),
  },
  {
    file: 'libenes.jpeg',
    storagePath: 'products/libanais.jpg',
    match: (p) => catIs(p, 'libanais') || nameHas(p, 'libanais'),
  },
  {
    file: 'makloub.jpeg',
    storagePath: 'products/makloub.jpg',
    match: (p) => catIs(p, 'makloub') || nameHas(p, 'makloub'),
  },
  {
    file: 'sandwitch.jpeg',
    storagePath: 'products/sandwich.jpg',
    match: (p) => nameHas(p, 'sandwich'),
  },
  {
    file: 'tacos.jpeg',
    storagePath: 'products/tacos.jpg',
    match: (p) => nameHas(p, 'tacos') || nameHas(p, 'takos'),
  },
];

const contentTypeFor = (file) => (file.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');

const prisma = new PrismaClient();
const products = await prisma.product.findMany({
  select: {
    id: true,
    name: true,
    image_url: true,
    dish_type: true,
    category: true,
    restaurant: { select: { name: true } },
  },
});
console.log(`Produits en base : ${products.length}`);

const updates = []; // { productId, name, storagePath }
const seen = new Set();

for (const image of IMAGES) {
  const matched = products.filter((p) => image.match(p));
  const toUpdate = matched.filter((p) => !hasRealPhoto(p));
  const kept = matched.filter((p) => hasRealPhoto(p));
  const already = toUpdate.filter((p) => seen.has(p.id));
  console.log(`\n${image.file} → ${image.storagePath} : ${matched.length} produit(s)`);
  for (const p of toUpdate) {
    if (seen.has(p.id)) continue;
    const current = p.image_url ? (p.image_url.includes('picsum.photos') ? 'placeholder picsum' : p.image_url) : 'aucune';
    console.log(`  ~ ${p.name} (${p.restaurant?.name ?? '—'}) — image actuelle : ${current}`);
    seen.add(p.id);
    updates.push({ productId: p.id, name: p.name, storagePath: image.storagePath });
  }
  for (const p of already) {
    console.log(`  x ${p.name} (${p.restaurant?.name ?? '—'}) — déjà affectée par une autre règle`);
  }
  for (const p of kept) {
    console.log(`  = ${p.name} (${p.restaurant?.name ?? '—'}) — photo existante conservée`);
  }
  if (matched.length === 0) console.log('  (aucun produit correspondant)');
}

console.log(`\nTotal à mettre à jour : ${updates.length}`);
if (!APPLY) {
  console.log('Dry-run : rien écrit. Relancez avec --apply pour uploader + mettre à jour.');
  await prisma.$disconnect();
  process.exit(0);
}

/* Upload une seule fois par fichier (les produits partagent l'URL). */
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
const urls = new Map();
for (const image of IMAGES) {
  if (!updates.some((u) => u.storagePath === image.storagePath)) continue;
  const buffer = readFileSync(new URL(`../../sudo_habichou/assets/${image.file}`, import.meta.url));
  const { error } = await supabase.storage
    .from(bucket)
    .upload(image.storagePath, buffer, { contentType: contentTypeFor(image.file), upsert: true });
  if (error) {
    console.error(`Echec d'upload ${image.file} : ${error.message}`);
    await prisma.$disconnect();
    process.exit(1);
  }
  const { data } = await supabase.storage.from(bucket).getPublicUrl(image.storagePath);
  /* Cache-buster : chemin stable, URL neuve à chaque run → les clients
   * (cache expo-image par URL) rechargent la version fraîche. */
  urls.set(image.storagePath, `${data.publicUrl}?v=${Date.now()}`);
  console.log(`Upload OK : ${image.file} → ${urls.get(image.storagePath)}`);
}

for (const u of updates) {
  await prisma.product.update({ where: { id: u.productId }, data: { image_url: urls.get(u.storagePath) } });
  console.log(`  image_url mise à jour : ${u.name}`);
}
console.log(`\n${updates.length} produit(s) mis(es) à jour.`);
await prisma.$disconnect();
