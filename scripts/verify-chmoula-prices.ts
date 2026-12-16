import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: { restaurant: { name: 'Chmoula' } },
    select: { id: true, name: true, price: true, sizes: true },
    orderBy: { name: 'asc' },
  });

  for (const p of products) {
    if (p.sizes) {
      console.log(p.name + ': ' + JSON.stringify(p.sizes));
    }
  }
}

main().finally(async () => { await prisma.$disconnect(); });