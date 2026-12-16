/* Aperçu : dish_types présents + specialités par commerce. */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const groups = await prisma.product.groupBy({
  by: ['dish_type'],
  where: { dish_type: { not: null }, is_available: true },
  _count: true,
});
console.log('dish_types en base :');
for (const g of groups.sort((a, b) => b._count - a._count)) console.log(`  ${g.dish_type} : ${g._count}`);

const restaurants = await prisma.restaurant.findMany({
  select: { name: true, category: true },
  orderBy: { name: 'asc' },
});
console.log('\nrestaurants :', restaurants.map((r) => `${r.name}(${r.category})`).join(', '));

await prisma.$disconnect();
