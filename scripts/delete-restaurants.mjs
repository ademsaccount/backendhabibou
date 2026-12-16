/* Suppression des commerce hors Chmoula / Resto R17 / Pizza woods /
 * Marché Frais (l'épicerie vient d'être importée — conservée).
 *
 * 1. Supprime les order_items qui référencent les produits à supprimer
 *    (FK Product→OrderItem = RESTRICT, sinon la suppression échoue).
 *    Les commandes sont conservées (restaurant_id → null, colonne nullable).
 * 2. Supprime les 7 restaurants : produits, stories, supplements, sauces,
 *    salades partent en cascade ; avis et commandes survivent en null.
 *
 * Usage :
 *   node scripts/delete-restaurants.mjs           # aperçu (dry-run)
 *   node scripts/delete-restaurants.mjs --apply   # exécution réelle
 */
import { PrismaClient } from '@prisma/client';

const APPLY = process.argv.includes('--apply');
const KEEP = ['Chmoula', 'Resto R17', 'Pizza woods', 'Marché Frais'];

const prisma = new PrismaClient();

const restaurants = await prisma.restaurant.findMany({
  select: { id: true, name: true, category: true },
  orderBy: { name: 'asc' },
});

/* Garde-fou : les 4 nominatifs doivent exister exactement. */
for (const k of KEEP) {
  const hits = restaurants.filter((r) => r.name === k);
  if (hits.length !== 1) {
    console.error(`Garde-fou : "${k}" trouvé ${hits.length} fois — arrêt.`);
    await prisma.$disconnect();
    process.exit(1);
  }
}

const toDelete = restaurants.filter((r) => !KEEP.includes(r.name));
const deleteIds = toDelete.map((r) => r.id);

console.log('À supprimer :');
for (const r of toDelete) console.log(`  - ${r.name} (${r.id}, ${r.category})`);
console.log('\nÀ conserver :');
for (const r of restaurants.filter((r) => KEEP.includes(r.name))) console.log(`  * ${r.name}`);

/* Order_items bloquants sur les produits des restos à supprimer. */
const delProducts = await prisma.product.findMany({
  where: { restaurant_id: { in: deleteIds } },
  select: { id: true },
});
const delProdIds = delProducts.map((p) => p.id);
const blocking = delProdIds.length
  ? await prisma.orderItem.count({ where: { product_id: { in: delProdIds } } })
  : 0;

const [orders, reviews, stories, products] = await Promise.all([
  prisma.order.count({ where: { restaurant_id: { in: deleteIds } } }),
  prisma.review.count({ where: { restaurant_id: { in: deleteIds } } }),
  prisma.story.count({ where: { restaurant_id: { in: deleteIds } } }),
  prisma.product.count({ where: { restaurant_id: { in: deleteIds } } }),
]);

console.log(`\nProduits supprimés (cascade) : ${products}`);
console.log(`Stories supprimées (cascade) : ${stories}`);
console.log(`Order_items supprimés (blocage RESTRICT) : ${blocking}`);
console.log(`Commandes conservées (restaurant_id → null) : ${orders}`);
console.log(`Avis conservés (restaurant_id → null) : ${reviews}`);

if (!APPLY) {
  console.log('\nDry-run : rien écrit. Relancez avec --apply pour exécuter.');
  await prisma.$disconnect();
  process.exit(0);
}

if (blocking > 0) {
  const del = await prisma.orderItem.deleteMany({ where: { product_id: { in: delProdIds } } });
  console.log(`\norder_items supprimés : ${del.count}`);
}

const delRestaurants = await prisma.restaurant.deleteMany({ where: { id: { in: deleteIds } } });
console.log(`restaurants supprimés : ${delRestaurants.count}`);

/* Vérification finale. */
const remaining = await prisma.restaurant.findMany({ select: { name: true }, orderBy: { name: 'asc' } });
console.log(`\nRestaurants restants (${remaining.length}) : ${remaining.map((r) => r.name).join(', ')}`);

const [p, o, rev, st] = await Promise.all([
  prisma.product.count(),
  prisma.order.count(),
  prisma.review.count(),
  prisma.story.count(),
]);
console.log(`Global après : produits=${p} commandes=${o} avis=${rev} stories=${st}`);

await prisma.$disconnect();
