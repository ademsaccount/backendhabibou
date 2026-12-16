/* Aperçu : catégories admin + specialités par commerce. */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const cats = await prisma.category.findMany({ orderBy: { position: 'asc' } }).catch(() => null);
if (cats) {
  console.log('Category (admin) :');
  for (const c of cats) console.log(`  ${c.slug} | ${c.name_fr} | media=${c.media_url ?? '—'} | pos=${c.position}`);
} else {
  console.log('table Category : lecture impossible');
}

const restaurants = await prisma.restaurant.findMany({
  select: { name: true, _count: { select: { products: true } } },
});
console.log('\nrestaurants :');
for (const r of restaurants) console.log(`  ${r.name} : ${r._count.products} produits`);

await prisma.$disconnect();
