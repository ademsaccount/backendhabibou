import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Fetching Chmoula products with prices...\n');

  const products = await prisma.product.findMany({
    where: {
      restaurant: {
        name: 'Chmoula',
      },
    },
    select: {
      id: true,
      name: true,
      price: true,
      category: true,
      dish_type: true,
      flavor: true,
      sizes: true,
      options: true,
      is_available: true,
      restaurant: {
        select: {
          id: true,
          name: true,
        },
      },
      supplements: {
        select: {
          supplement_id: true,
          extra_price_override: true,
          sort_order: true,
          supplement: {
            select: {
              id: true,
              name: true,
              default_extra_price: true,
            },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
  });

  console.log(`Found ${products.length} products for Chmoula\n`);

  for (const product of products) {
    console.log(`\n${product.name}`);
    console.log(`  ID: ${product.id}`);
    console.log(`  Category: ${product.category}`);
    console.log(`  Dish Type: ${product.dish_type || 'N/A'}`);
    console.log(`  Flavor: ${product.flavor || 'N/A'}`);
    console.log(`  Available: ${product.is_available ? 'Yes' : 'No'}`);
    console.log(`  Base Price: ${product.price} DT`);

    if (product.sizes) {
      console.log(`  Sizes:`);
      try {
        const sizes = product.sizes as any[];
        for (const size of sizes) {
          console.log(`  - ${size.label}: ${size.price} DT`);
        }
      } catch {
        console.log(`  - (raw): ${JSON.stringify(product.sizes)}`);
      }
    }

    if (product.options) {
      console.log(`  Variants/Options:`);
      try {
        const options = product.options as any[];
        for (const opt of options) {
          console.log(`  - ${opt.label}: ${opt.price} DT`);
        }
      } catch {
        console.log(`  - (raw): ${JSON.stringify(product.options)}`);
      }
    }

    if (product.supplements.length > 0) {
      console.log(`  Supplements:`);
      for (const sup of product.supplements) {
        const price = sup.extra_price_override ?? sup.supplement.default_extra_price;
        console.log(`  - ${sup.supplement.name}: +${price} DT`);
      }
    }
  }

  console.log('\n\nCSV FORMAT:');
  console.log('Product ID,Product Name,Category,Base Price,Size/Label,Size Price,Available');

  for (const product of products) {
    if (product.sizes) {
      try {
        const sizes = product.sizes as any[];
        for (const size of sizes) {
          console.log(`"${product.id}","${product.name}","${product.category}","${product.price}","${size.label}","${size.price}",${product.is_available}`);
        }
      } catch {
        console.log(`"${product.id}","${product.name}","${product.category}","${product.price}","","",${product.is_available}`);
      }
    } else if (product.options) {
      try {
        const options = product.options as any[];
        for (const opt of options) {
          console.log(`"${product.id}","${product.name}","${product.category}","${product.price}","${opt.label}","${opt.price}",${product.is_available}`);
        }
      } catch {
        console.log(`"${product.id}","${product.name}","${product.category}","${product.price}","","",${product.is_available}`);
      }
    } else {
      console.log(`"${product.id}","${product.name}","${product.category}","${product.price}","","",${product.is_available}`);
    }
  }
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });