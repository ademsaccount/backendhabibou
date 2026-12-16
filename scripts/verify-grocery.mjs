/* Vérification post-import : URLs d'images joignables + catégories en base. */
import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const envText = readFileSync(new URL('../.env', import.meta.url), 'utf8');
const envs = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);

const prisma = new PrismaClient();
const products = await prisma.product.findMany({
  where: { restaurant_id: 'seed-resto-3' },
  select: { id: true, name: true, price: true, category: true, image_url: true },
  orderBy: { name: 'asc' },
});
console.log(`Produits : ${products.length}`);

const withImg = products.filter((p) => p.image_url);
console.log(`Avec image : ${withImg.length} | sans : ${products.length - withImg.length}`);

/* Échantillon de 8 URLs : code HTTP attendu 200. */
const sample = withImg.filter((_, i) => i % 26 === 0).slice(0, 8);
let ok = 0;
for (const p of sample) {
  try {
    const res = await fetch(p.image_url, { method: 'HEAD' });
    const good = res.status === 200;
    if (good) ok += 1;
    console.log(`  ${good ? 'OK ' : 'ERR'} ${res.status} ${p.name} → ${p.image_url.split('/').pop().slice(0, 40)}`);
  } catch (e) {
    console.log(`  ERR ${p.name} : ${e.message}`);
  }
}
console.log(`Échantillon : ${ok}/${sample.length} en 200`);

/* Catégories = chips de l'écran Épicerie. */
const cats = [...new Set(products.map((p) => p.category))].sort();
const counts = {};
for (const p of products) counts[p.category] = (counts[p.category] ?? 0) + 1;
console.log('\nCatégories (chips client) :');
for (const c of cats) console.log(`  ${c} : ${counts[c]}`);

const CANON = ['Épicerie', 'Sauces', 'Yougourts', 'Pastas', 'Conserves', 'Frais', 'Boissons', 'Boulangerie', 'Fruits', 'Légumes', 'Snacks', 'Entretien', 'Petit-déjeuner'];
const bad = cats.filter((c) => !CANON.includes(c));
console.log(`\nHors liste canonique : ${bad.length ? bad.join(', ') : 'aucune'}`);
console.log(`Absentes du catalogue : ${CANON.filter((c) => !cats.includes(c)).join(', ') || 'aucune'}`);

/* Prix nuls/négatifs ? */
const badPrice = products.filter((p) => !(p.price > 0));
console.log(`Prix invalides : ${badPrice.length}`);

/* Duplicata de noms ? */
const names = products.map((p) => p.name.toLowerCase());
const dupes = names.filter((n, i) => names.indexOf(n) !== i);
console.log(`Noms dupliqués : ${dupes.length ? [...new Set(dupes)].join(', ') : 'aucun'}`);

/* Les commandes sont-elles intactes ? */
const orders = await prisma.order.count();
const orderItems = await prisma.orderItem.count();
console.log(`\nCommandes : ${orders} | order_items : ${orderItems} (avant : 72 / 86)`);

await prisma.$disconnect();
