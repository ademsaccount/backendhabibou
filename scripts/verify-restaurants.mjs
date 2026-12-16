/* Vérification post-suppression des commerce. */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const restaurants = await prisma.restaurant.findMany({
  select: {
    id: true, name: true, category: true,
    _count: { select: { products: true, orders: true, reviews: true, stories: true } },
  },
  orderBy: { name: 'asc' },
});
console.log(`Restaurants : ${restaurants.length}`);
for (const r of restaurants) console.log(`  ${r.name} | ${r.category} | p=${r._count.products} o=${r._count.orders} rev=${r._count.reviews} st=${r._count.stories}`);

/* Intégrité : aucun order_item orphelin, aucun produit hors commerce. */
const orphanItems = await prisma.$queryRaw`
  SELECT COUNT(*)::int AS n FROM "OrderItem" oi
  LEFT JOIN "Product" p ON p.id = oi.product_id
  WHERE p.id IS NULL`;
const orphanProducts = await prisma.$queryRaw`
  SELECT COUNT(*)::int AS n FROM "Product" pr
  LEFT JOIN "Restaurant" r ON r.id = pr.restaurant_id
  WHERE r.id IS NULL`;
console.log(`\norder_items orphelins : ${orphanItems[0].n}`);
console.log(`produits sans commerce : ${orphanProducts[0].n}`);

/* Commandes sans commerce (SetNull attendu) et leur contenu. */
const nullOrders = await prisma.order.count({ where: { restaurant_id: null } });
const nullOrdersWithItems = await prisma.order.findMany({
  where: { restaurant_id: null },
  select: { id: true, status: true, _count: { select: { items: true } } },
});
console.log(`\ncommandes sans commerce (SetNull) : ${nullOrders}`);
const empty = nullOrdersWithItems.filter((o) => o._count.items === 0).length;
console.log(`  dont sans aucune ligne : ${empty}`);

/* L'épicerie est-elle intacte ? */
const grocery = await prisma.product.count({ where: { restaurant_id: 'seed-resto-3' } });
const groceryImg = await prisma.product.count({ where: { restaurant_id: 'seed-resto-3', image_url: { not: null } } });
console.log(`\nMarché Frais : ${grocery} produits, ${groceryImg} avec image`);

await prisma.$disconnect();
