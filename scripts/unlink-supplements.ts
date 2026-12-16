import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Supplement IDs found in database (with correct names/spelling)
const supplementIdsToUnlink = [
  '45a94435-d6bd-4488-89ad-c16db88fb08a', // Œuf
  'b7769441-6b91-4f1c-98c9-48d4ea2bced9', // Œuf frit
  '6290c279-b5b7-4f33-a632-2d2e38c6db58', // Merguez
  'e612f07f-feae-4320-9b3a-2f08f947aad5', // Kwika
  '657a7741-00eb-4223-ba4f-d579e02c6f54', // Salami
  '7497432b-c85c-4680-8c93-9e3655eb311e', // Thon (tuna)
];

async function main() {
  console.log('🔍 Finding supplements to unlink...');

  const supplements = await prisma.supplement.findMany({
    where: {
      id: { in: supplementIdsToUnlink },
    },
    select: { id: true, name: true },
  });

  if (supplements.length === 0) {
    console.log('❌ No matching supplements found.');
    return;
  }

  console.log(`✅ Found ${supplements.length} supplements:`);
  supplements.forEach((s) => console.log(`   - ${s.name} (${s.id})`));

  const supplementIds = supplements.map((s) => s.id);

  // Count current ProductSupplement links
  const linkCount = await prisma.productSupplement.count({
    where: {
      supplement_id: { in: supplementIds },
    },
  });

  console.log(`\n🔗 Found ${linkCount} product-supplement links to remove.`);

  if (linkCount === 0) {
    console.log('ℹ️ No links to remove. Supplements are already unlinked.');
    return;
  }

  console.log('\n⚠️  This will DELETE all ProductSupplement links for these supplements.');
  console.log('   The Supplement records themselves will be KEPT in the database.');

  // Delete ProductSupplement links
  const deleted = await prisma.productSupplement.deleteMany({
    where: {
      supplement_id: { in: supplementIds },
    },
  });

  console.log(`\n✅ Successfully deleted ${deleted.count} product-supplement links.`);

  // Verify
  const remainingLinks = await prisma.productSupplement.count({
    where: {
      supplement_id: { in: supplementIds },
    },
  });

  if (remainingLinks === 0) {
    console.log('✅ Verified: No remaining product-supplement links for these supplements.');
  } else {
    console.log(`⚠️ Warning: ${remainingLinks} links still remain.`);
  }

  // Show remaining supplements (should still exist)
  const remainingSupplements = await prisma.supplement.findMany({
    where: { id: { in: supplementIds } },
    select: { id: true, name: true, in_catalog: true },
  });

  console.log('\n📋 Supplements still in database (unlinked from products):');
  remainingSupplements.forEach((s) =>
    console.log(`   - ${s.name} (${s.id}) - in_catalog: ${s.in_catalog}`)
  );
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });