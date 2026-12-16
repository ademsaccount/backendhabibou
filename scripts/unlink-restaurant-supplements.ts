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
  console.log('🔍 Removing RestaurantSupplement links...\n');

  const deleted = await prisma.restaurantSupplement.deleteMany({
    where: {
      supplement_id: { in: supplementIds },
    },
  });

  console.log(`✅ Successfully deleted ${deleted.count} RestaurantSupplement links.`);

  // Verify
  const remaining = await prisma.restaurantSupplement.count({
    where: { supplement_id: { in: supplementIds } },
  });

  if (remaining === 0) {
    console.log('✅ Verified: No remaining RestaurantSupplement links.');
  } else {
    console.log(`⚠️ Warning: ${remaining} links still remain.`);
  }
}

main()
  .catch((e) => console.error('❌ Error:', e))
  .finally(async () => await prisma.$disconnect());