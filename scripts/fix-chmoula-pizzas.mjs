/* Chmoula : supprime le produit "Nothig" (test) et met l'image de la Pizza
 * 4 Saisons sur les 4 pizzas sans photo (Chicago, Chmoula, Escalope,
 * Festivale).
 *
 * Usage :
 *   node scripts/fix-chmoula-pizzas.mjs           # aperçu (dry-run)
 *   node scripts/fix-chmoula-pizzas.mjs --apply   # exécution réelle
 */
import { PrismaClient } from '@prisma/client';

const APPLY = process.argv.includes('--apply');
const SRC_NAME = 'Pizza 4 Saisons';
const TARGETS = ['Pizza Chicago', 'Pizza Chmoula', 'Pizza Escalope', 'Pizza Festivale'];
const REMOVE = 'Nothig';

const prisma = new PrismaClient();

const chmoula = await prisma.restaurant.findFirst({ where: { name: 'Chmoula' }, select: { id: true } });
if (!chmoula) { console.error('Chmoula introuvable'); process.exit(1); }

const src = await prisma.product.findFirst({
  where: { restaurant_id: chmoula.id, name: SRC_NAME },
  select: { name: true, image_url: true },
});
if (!src?.image_url) { console.error(`"${SRC_NAME}" introuvable ou sans image`); process.exit(1); }
console.log(`Image source (${SRC_NAME}) : ${src.image_url}`);

const targets = await prisma.product.findMany({
  where: { restaurant_id: chmoula.id, name: { in: TARGETS } },
  select: { id: true, name: true, image_url: true },
});
console.log(`\nPizzas cibles trouvées : ${targets.length}/${TARGETS.length}`);
for (const t of targets) console.log(`  ${t.name} | actuel : ${t.image_url ?? '—'}`);
const missing = TARGETS.filter((n) => !targets.some((t) => t.name === n));
if (missing.length) console.log(`  absentes : ${missing.join(', ')}`);

const junk = await prisma.product.findFirst({
  where: { restaurant_id: chmoula.id, name: REMOVE },
  select: { id: true, name: true },
});
console.log(`\nProduit à supprimer : ${junk ? `${junk.name} (${junk.id})` : `"${REMOVE}" introuvable`}`);

if (junk) {
  const blocking = await prisma.orderItem.count({ where: { product_id: junk.id } });
  const carts = await prisma.cartItem.count({ where: { product_id: junk.id } });
  console.log(`  order_items liés : ${blocking} | cart_items liés : ${carts}`);
}

if (!APPLY) {
  console.log('\nDry-run : rien écrit. Relancez avec --apply pour exécuter.');
  await prisma.$disconnect();
  process.exit(0);
}

if (junk) {
  const delItems = await prisma.orderItem.deleteMany({ where: { product_id: junk.id } });
  const delCarts = await prisma.cartItem.deleteMany({ where: { product_id: junk.id } });
  const del = await prisma.product.delete({ where: { id: junk.id } });
  console.log(`\nSupprimé : ${del.name} (order_items=${delItems.count}, cart_items=${delCarts.count})`);
}

let updated = 0;
for (const t of targets) {
  if (t.image_url === src.image_url) { console.log(`  déjà à jour : ${t.name}`); continue; }
  await prisma.product.update({ where: { id: t.id }, data: { image_url: src.image_url } });
  updated += 1;
  console.log(`  image posée : ${t.name}`);
}
console.log(`\nPizzas mises à jour : ${updated}`);

/* Vérification. */
const after = await prisma.product.findMany({
  where: { restaurant_id: chmoula.id },
  select: { name: true, image_url: true },
});
const noImg = after.filter((p) => !p.image_url);
console.log(`\nChmoula : ${after.length} produits | sans image : ${noImg.length}`);
for (const p of noImg) console.log(`  encore sans image : ${p.name}`);

await prisma.$disconnect();
