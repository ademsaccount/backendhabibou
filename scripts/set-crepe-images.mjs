/* Images crêpes : upload des assets (salée + sucrée) vers Supabase Storage
 * puis affectation aux produits Crêpe correspondants (image_url).
 * Dry-run par défaut ; --apply pour écrire.
 *
 * Usage :
 *   node scripts/set-crepe-images.mjs           # aperçu
 *   node scripts/set-crepe-images.mjs --apply   # upload + écriture en base
 */
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

const APPLY = process.argv.includes('--apply');

/* Assets (projet racine). */
const SALEE_PATH = new URL('../../crepe_salee.png', import.meta.url);
const SUCREE_PATH = new URL('../../crepe_sucree_plate.png', import.meta.url);

/* Chemins stables dans le bucket (upsert à chaque run). */
const SALEE_STORAGE = 'products/crepe-salee.png';
const SUCREE_STORAGE = 'products/crepe-sucree.png';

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

const prisma = new PrismaClient();

/** minuscules + accents retirés. */
function normalize(name) {
  return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Détecte les produits crêpe. */
function isCrepe(product) {
  const n = normalize((product.name ?? '') + ' ' + (product.dish_type ?? ''));
  return n.includes('crepe') || n.includes('crêpe');
}

const candidates = await prisma.product.findMany({
  select: { id: true, name: true, dish_type: true, image_url: true, is_available: true, restaurant: { select: { name: true } } },
  orderBy: { name: 'asc' },
});
const crepes = candidates.filter(isCrepe);

if (crepes.length === 0) {
  console.log('Aucun produit crêpe trouvé.');
  await prisma.$disconnect();
  process.exit(0);
}

/* Classification sucrée / salée par mots-clés dans le nom. */
const SWEET_KEYWORDS = ['choco', 'chocolat', 'nutella', 'pistachio', 'friscobite', 'sucre', 'confiture', 'miel', 'banane', 'fraise', 'caramel'];
const SAVORY_KEYWORDS = ['jambon', 'morjen', 'poulet', 'champignon', 'thon', 'viande', 'hach', 'fromage', 'oeuf', 'egg', 'cheese', 'sausage', 'merguez', 'salami', 'poulet', 'poulet', 'poulet'];

function classify(name) {
  const n = normalize(name);
  if (SAVORY_KEYWORDS.some(k => n.includes(normalize(k)))) return 'salee';
  if (SWEET_KEYWORDS.some(k => n.includes(normalize(k)))) return 'sucree';
  return 'inconnu';
}

const byType = { salee: [], sucree: [], inconnu: [] };
for (const p of crepes) {
  const t = classify(p.name);
  byType[t].push(p);
}

console.log(`Produits crêpe trouvés : ${crepes.length}`);
console.log(`  → salées : ${byType.salee.length}`);
console.log(`  → sucrées : ${byType.sucree.length}`);
console.log(`  → non classées : ${byType.inconnu.length}`);
console.log('');

for (const t of ['salee', 'sucree', 'inconnu']) {
  if (byType[t].length === 0) continue;
  console.log(`--- ${t.toUpperCase()} ---`);
  for (const p of byType[t]) {
    console.log(`  - ${p.name} (${p.restaurant?.name ?? '—'}) — image actuelle : ${p.image_url ?? 'aucune'}`);
  }
  console.log('');
}

if (!APPLY) {
  console.log('Dry-run : rien écrit. Relancez avec --apply pour uploader + mettre à jour.');
  await prisma.$disconnect();
  process.exit(0);
}

const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
const urls = {};

/* Upload image salée. */
if (byType.salee.length > 0) {
  const buf = readFileSync(SALEE_PATH);
  const { error } = await supabase.storage.from(bucket).upload(SALEE_STORAGE, buf, { contentType: 'image/png', upsert: true });
  if (error) { console.error(`Echec upload salée : ${error.message}`); await prisma.$disconnect(); process.exit(1); }
  const { data } = await supabase.storage.from(bucket).getPublicUrl(SALEE_STORAGE);
  urls.salee = `${data.publicUrl}?v=${Date.now()}`;
  console.log(`Upload salée OK : ${urls.salee}`);
}

/* Upload image sucrée. */
if (byType.sucree.length > 0) {
  const buf = readFileSync(SUCREE_PATH);
  const { error } = await supabase.storage.from(bucket).upload(SUCREE_STORAGE, buf, { contentType: 'image/png', upsert: true });
  if (error) { console.error(`Echec upload sucrée : ${error.message}`); await prisma.$disconnect(); process.exit(1); }
  const { data } = await supabase.storage.from(bucket).getPublicUrl(SUCREE_STORAGE);
  urls.sucree = `${data.publicUrl}?v=${Date.now()}`;
  console.log(`Upload sucrée OK : ${urls.sucree}`);
}

/* Mise à jour produits. */
let updated = 0;
for (const p of byType.salee) {
  await prisma.product.update({ where: { id: p.id }, data: { image_url: urls.salee } });
  console.log(`  image_url mise à jour (salée) : ${p.name}`);
  updated++;
}
for (const p of byType.sucree) {
  await prisma.product.update({ where: { id: p.id }, data: { image_url: urls.sucree } });
  console.log(`  image_url mise à jour (sucrée) : ${p.name}`);
  updated++;
}

console.log(`\n${updated} produit(s) mis(es) à jour.`);

if (byType.inconnu.length > 0) {
  console.log('\nProduits non classés (image inchangée) :');
  for (const p of byType.inconnu) console.log(`  - ${p.name}`);
}

await prisma.$disconnect();