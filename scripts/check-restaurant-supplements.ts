import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const supplementIds = [
  '45a94435-d6bd-4488-89ad-c16db88fb08a', // Œuf
  'b7769441-6b91-4f1c-98c9-48d4ea2bced9', // Œuf frit
  '6290c279-b5b7-4f33-a632-2d2e38c6db58', // Merguez
  'e612f07f-feae-4320-9b3a-2f08f947aad5', // Kwika
  '657a7741-00eb-4223-ba4f-d579e02c6f54', // Salami
  '7497432b-c85c-4680-8c93-9e3655eb311e', // Thon
];

async function main() {
  console.log('🔍 Checking RestaurantSupplement links...\n');

  const links = await prisma.restaurantSupplement.findMany({
    where: {
      supplement_id: { in: supplementIds },
    },
    include: {
      restaurant: { select: { id: true, name: true } },
      supplement: { select: { name: true } },
    },
  });

  if (links.length === 0) {
    console.log('✅ No RestaurantSupplement links found for these supplements.');
  } else {
    console.log(`⚠️ Found ${links.length} RestaurantSupplement links:`);
    links.forEach((link) =>
      console.log(`   - ${link.supplement.name} linked to restaurant: ${link.restaurant.name} (${link.restaurant.id})`)
    );
  }
}

main()
  .catch((e) => console.error('❌ Error:', e))
  .finally(async () => await prisma.$disconnect());