import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Price updates organized by product ID and size
const priceUpdates = [
  // PIZZAS
  { id: '90d6db8a-6f1f-43bc-a424-e5c9f1db2641', name: 'Pizza Margherita', price: 9, sizes: { Standard: 9, Large: 11 } },
  { id: '8abbb87f-08df-40b7-9768-ed3e3bbda473', name: 'Pizza Végétarienne', price: 14, sizes: { Standard: 14 } },
  { id: 'ad0cd696-e494-4c50-b6ac-3b68d592ca67', name: 'Pizza Neptune', price: 13, sizes: { Standard: 13, Large: 16 } },
  { id: '66a77ca9-1aa8-4332-87bc-6e6532546a12', name: 'Pizza Chicago', price: 14, sizes: { Standard: 14, Large: 17 } },
  { id: 'becd45ef-6ff2-477a-993b-3bbdc7a19180', name: 'Pizza Champignons', price: 14, sizes: { Standard: 14, Large: 16 } },
  { id: '976bbecc-1162-47e6-9649-5b6e991188f8', name: 'Pizza 4 Saisons', price: 15, sizes: { Standard: 15, Large: 18 } },
  { id: '8135e38a-d260-4018-82b7-b6b97c92e052', name: 'Pizza Escalope', price: 14, sizes: { Standard: 14, Large: 17 } },
  { id: '9003097f-ba9d-4916-9c61-2858b031963b', name: 'Pizza Festivale', price: 18, sizes: { Standard: 18 } },
  { id: 'f272877d-0a95-4e28-93b5-133c751caca6', name: 'Pizza Mexicaine', price: 20, sizes: { Standard: 20 } },
  { id: 'b355cdc6-7161-4024-88bb-17628ac34f71', name: 'Pizza 4 Fromages', price: 22, sizes: { Standard: 22 } },
  { id: '305d50d8-e79c-4e52-881d-6e76f985977d', name: 'Pizza Chmoula', price: 28, sizes: { Standard: 28 } },

  // TACOS (by_size with Standard/XL)
  { id: '09d5fb07-c865-48a4-8035-1fac1560a46c', name: 'Tacos Jambon', price: 9, sizes: { Standard: 9, XL: 14 } },
  { id: '6017600b-98ab-4c75-9047-feaa1a940b17', name: 'Tacos Thon', price: 10, sizes: { Standard: 10, XL: 15 } },
  { id: 'c43bc8bd-0138-4299-826c-2c3298cd16d9', name: 'Tacos Escalope', price: 12, sizes: { Standard: 12, XL: 17 } },
  { id: '8c323292-a924-469a-aa03-5ee8542d3d4e', name: 'Tacos Escalope panée', price: 13, sizes: { Standard: 13, XL: 18 } },
  { id: 'f3127f6a-db2a-489b-bcc1-2cb09dca2c69', name: 'Tacos Chawarma', price: 11, sizes: { Standard: 11, XL: 16 } },
  { id: '8dd2a301-e7e3-497a-b9b4-d99b4988e312', name: 'Tacos Cordonbleu', price: 13, sizes: { Standard: 13, XL: 18 } },
  { id: '2c97ba60-ad68-473f-bb28-af365c38589e', name: 'Tacos Viande hachée', price: 15, sizes: { Standard: 15, XL: 20 } },

  // BURGERS (fixed price)
  { id: '486b0c68-ff21-472f-8e5c-1b04cd19dd98', name: 'Beef burger', price: 12 },
  { id: '227005be-3523-49c3-9340-6b4940adfe2d', name: 'Crispy burger', price: 11 },
  { id: '65b6085b-6810-4e27-b7f3-af73f9c22cc8', name: 'Sunrise burger', price: 14 },
  { id: '9ca46080-01dc-4943-a78c-65666b5e37ea', name: 'Double Crispy', price: 13 },
  { id: '525e86a4-c107-41f1-93a6-3e9dcbf0681c', name: 'Big Beef burger', price: 16 },

  // SANDWICHES
  { id: '6d14c92b-4f52-45a3-852a-ec03c661e2f3', name: 'Sandwich Jambon', price: 4.5 },
  { id: 'e02c69b7-7cca-406e-bb96-3303d8e295ed', name: 'Sandwich Chawarma', price: 6 },
  { id: '76ec4439-df6c-4a57-9f76-7df04d788d69', name: 'Sandwich Escalope', price: 6.5 },
  { id: '7db7cf2f-b375-4acb-986b-b6ebd2f2c00f', name: 'Sandwich Escalope panée', price: 7.5 },
  { id: 'efd4688f-d61a-4350-a587-0ce082a575a0', name: 'Sandwich Cordon bleu', price: 7.5 },
  { id: 'a41a4a7b-0c77-4780-a915-f81aa20784a3', name: 'Sandwich Thon', price: 5 },

  // LIBANAIS (all +1)
  { id: '123e0971-f07f-43be-b739-3fe6f23c7a0a', name: 'Libanais Jambon', price: 7.5 },
  { id: '278c36bf-641e-413f-ac46-1be7b68ebd55', name: 'Libanais Thon', price: 8 },
  { id: '9944072b-44f7-4322-93fd-2b83f480d298', name: 'Libanais Pepperoni', price: 8.5 },
  { id: '73e2d053-09a6-4a8e-afec-d2ca65381a51', name: 'Libanais Chawarma', price: 8.5 },
  { id: 'b80fdcd7-400e-4bf8-8c26-6fc6e18d2410', name: 'Libanais Escalope', price: 9 },
  { id: '160b7414-31b3-4220-92c5-554ceba9e266', name: 'Libanais Escalope panée', price: 10 },
  { id: '216f4f0c-0005-4201-ad61-8e311a53725c', name: 'Libanais Cordonbleu', price: 10.5 },
  { id: 'eeab3611-265a-4e3f-a150-3a59837bb935', name: 'Libanais Steak hachée', price: 13 },

  // MAKLOUB (all +0.5 to +1)
  { id: '3a5e117e-6af9-413f-bb01-cebba27c6d4c', name: 'Makloub Jambon', price: 7 },
  { id: 'd95743e5-3bd7-478c-ba60-aa4b7e34df7c', name: 'Makloub Thon', price: 8 },
  { id: '0c3c7582-896f-45be-8df4-5deab05c06f1', name: 'Makloub Pepperoni', price: 8.5 },
  { id: '23750ba8-444b-47e4-8349-fca4b39d96bd', name: 'Makloub Chawarma', price: 8.5 },
  { id: 'd3df5d53-d59a-44cc-9319-81ebb1edbae6', name: 'Makloub Escalope', price: 9 },
  { id: 'd5db5670-fb69-4130-ba8b-dd7a05df19e7', name: 'Makloub Escalope panée', price: 10 },
  { id: '40b8e317-e453-43fc-a2f9-c7fb61394586', name: 'Makloub Cordonbleu', price: 10.5 },
  { id: 'de7e2c6b-60e2-4291-957e-c3ef67461509', name: 'Makloub Steak hachée', price: 13 },

  // CORNETS (all +1)
  { id: 'f97c8b1a-b624-4394-938b-cc0b47679a5d', name: 'Cornet Jambon', price: 11 },
  { id: '57f77833-b18e-4fc4-ad78-2e857bd8cf7f', name: 'Cornet Thon', price: 12 },
  { id: '5f0dce4c-11ec-496c-a4f9-3c8abdebda67', name: 'Cornet Chawarma', price: 12.5 },
  { id: '7ddc4b7e-4f53-497c-8379-b6a3a6d1b268', name: 'Cornet Escalope', price: 13 },
  { id: 'f50f00c9-fea2-44e9-9418-81ea16d758b9', name: 'Cornet Escalope panée', price: 14 },
  { id: 'd480cc93-c408-4d1d-a654-667efba2ec2d', name: 'Cornet Cordonbleu', price: 14 },

  // BAGUETTES FARCIE
  { id: '8a7fba8f-c877-424a-a8b0-3762540421d9', name: 'Baguette Farcie Jambon', price: 10 },
  { id: '58f39630-52cb-44d0-b8de-28aee9dd1173', name: 'Baguette Farcie Thon', price: 10.5 },
  { id: 'd47bebf9-22b9-4193-9af6-6a6bc4ee2bbe', name: 'Baguette Farcie Chawarma', price: 11 },
  { id: '73b4193b-c028-4803-b6b0-11227ed318ec', name: 'Baguette Farcie Escalope', price: 12.5 },
  { id: '5e1bd843-e0ce-47e0-87d7-a70294fedea3', name: 'Baguette Farcie Escalope panée', price: 13 },
  { id: '4cc484c4-3013-4aed-a666-6f3b54a97782', name: 'Baguette Farcie Cordonbleu', price: 13.5 },
  { id: '30901c76-f2a1-481b-9ca7-054e7c5251e7', name: 'Baguette Farcie Spécial Chmoula', price: 20 },
];

async function main() {
  console.log('Updating Chmoula product prices...\n');

  let updated = 0;
  let errors = 0;

  for (const update of priceUpdates) {
    try {
      const { id, name, price, sizes } = update;

      // Check if product exists
      const existing = await prisma.product.findUnique({
        where: { id },
        select: { id: true, name: true, price: true, sizes: true },
      });

      if (!existing) {
        console.log(`⚠️  Product not found: ${name} (${id})`);
        errors++;
        continue;
      }

      // Build update data
      const updateData: any = { price };
      
      if (sizes) {
        // Convert sizes to JSON array format
        const sizesArray = Object.entries(sizes).map(([label, price]) => ({
          label,
          price,
        }));
        updateData.sizes = sizesArray;
      }

      await prisma.product.update({
        where: { id },
        data: updateData,
      });

      console.log(`✅ Updated: ${name} - Base: ${price} DT${sizes ? `, Sizes: ${JSON.stringify(sizes)}` : ''}`);
      updated++;
    } catch (error) {
      console.error(`❌ Failed to update ${update.name} (${update.id}):`, error);
      errors++;
    }
  }

  console.log(`\n✅ Updated ${updated} products`);
  if (errors > 0) console.log(`❌ Errors: ${errors}`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });