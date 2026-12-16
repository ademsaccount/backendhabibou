import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const searchTerms = [
  'oeuf',
  'merguez',
  'oeuf frit',
  'kwika',
  'salami',
  'ton',
];

async function main() {
  console.log('🔍 Searching for supplements...\n');

  for (const term of searchTerms) {
    const supplements = await prisma.supplement.findMany({
      where: {
        name: {
          contains: term,
          mode: 'insensitive',
        },
      },
      select: { id: true, name: true, in_catalog: true, default_extra_price: true },
    });

    if (supplements.length > 0) {
      console.log(`✅ Found for "${term}":`);
      supplements.forEach((s) =>
        console.log(`   - ${s.name} (${s.id}) - price: ${s.default_extra_price} - in_catalog: ${s.in_catalog}`)
      );
    } else {
      console.log(`❌ No matches for "${term}"`);
    }
  }

  // Also list all supplements to see what exists
  console.log('\n📋 All supplements in database:');
  const all = await prisma.supplement.findMany({
    select: { id: true, name: true, in_catalog: true, default_extra_price: true },
    orderBy: { name: 'asc' },
  });
  all.forEach((s) =>
    console.log(`   - ${s.name} (${s.id}) - price: ${s.default_extra_price} - in_catalog: ${s.in_catalog}`)
  );
}

main()
  .catch((e) => console.error('❌ Error:', e))
  .finally(async () => await prisma.$disconnect());