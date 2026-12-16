import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating Friscobite Restaurant...\n');

  // Check if restaurant already exists
  const existing = await prisma.restaurant.findFirst({
    where: { name: 'Friscobite' },
  });

  if (existing) {
    console.log('Restaurant already exists:', existing.id);
    return;
  }

  // Create restaurant
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'Friscobite',
      category: 'restaurant',
      description: 'Pizzas, burgers, crêpes, tacos, box et libanais',
      logo_url: null,
      cover_url: null,
      address: 'Tunisia',
      latitude: 33.5731,
      longitude: -7.5898,
      is_open: true,
      rating: 0,
      opening_hours: {
        open: '11:00',
        close: '23:00',
      },
    },
  });

  console.log('Created restaurant:', restaurant.id, restaurant.name);

  // Helper to get Chmoula product images for similar products
  const chmoulaProducts = await prisma.product.findMany({
    where: { restaurant: { name: 'Chmoula' } },
    select: { id: true, name: true, image_url: true, category: true, dish_type: true, flavor: true },
  });

  const chmoulaImageMap = new Map<string, string>();
  for (const p of chmoulaProducts) {
    if (p.image_url) {
      const key = `${p.category}|${p.dish_type || ''}|${p.flavor || ''}`.toLowerCase();
      chmoulaImageMap.set(key, p.image_url);
    }
  }

  // Helper to find image for a product
  const findImage = (category: string, dishType: string | null, flavor: string | null) => {
    const key = `${category}|${dishType || ''}|${flavor || ''}`.toLowerCase();
    return chmoulaImageMap.get(key) || null;
  };

  // PIZZAS (3 sizes: P / M / G)
  const pizzas = [
    {
      name: 'Pizza Margherita',
      description: 'Pizza à la sauce tomate et au fromage fondant',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 6,
      sizes: [{ label: 'Petite', price: 6 }, { label: 'Moyenne', price: 9 }, { label: 'Grande', price: 11 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Fromage Jambon',
      description: 'Pizza au jambon et au fromage fondant',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 7,
      sizes: [{ label: 'Petite', price: 7 }, { label: 'Moyenne', price: 9 }, { label: 'Grande', price: 11 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Thon',
      description: 'Pizza au thon, sauce tomate et fromage fondant',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 9,
      sizes: [{ label: 'Petite', price: 9 }, { label: 'Moyenne', price: 12 }, { label: 'Grande', price: 16 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza 4 Fromages',
      description: 'Pizza généreuse avec un mélange de quatre fromages',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 12,
      sizes: [{ label: 'Petite', price: 12 }, { label: 'Moyenne', price: 16 }, { label: 'Grande', price: 20 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Poulet',
      description: 'Pizza au poulet, fromage fondant et sauce',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 10,
      sizes: [{ label: 'Petite', price: 10 }, { label: 'Moyenne', price: 13 }, { label: 'Grande', price: 16 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Viande Hachée',
      description: 'Pizza à la viande hachée, fromage fondant et sauce',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 11,
      sizes: [{ label: 'Petite', price: 11 }, { label: 'Moyenne', price: 15 }, { label: 'Grande', price: 17 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Bacon',
      description: 'Pizza au bacon croustillant, fromage fondant et sauce',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 12,
      sizes: [{ label: 'Petite', price: 12 }, { label: 'Moyenne', price: 16 }, { label: 'Grande', price: 20 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Poulet Fumé',
      description: 'Pizza au poulet fumé et au fromage fondant',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 11,
      sizes: [{ label: 'Petite', price: 11 }, { label: 'Moyenne', price: 14 }, { label: 'Grande', price: 16 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Bœuf Fumé',
      description: 'Pizza au bœuf fumé et au fromage fondant',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 11,
      sizes: [{ label: 'Petite', price: 11 }, { label: 'Moyenne', price: 17 }, { label: 'Grande', price: 22 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
    {
      name: 'Pizza Friscobite',
      description: 'La pizza signature de la maison, généreusement garnie',
      category: 'Divers',
      dish_type: 'Pizza',
      flavor: null,
      price: 12,
      sizes: [{ label: 'Petite', price: 12 }, { label: 'Moyenne', price: 16 }, { label: 'Grande', price: 20 }],
      image_url: findImage('Divers', 'Pizza', null),
    },
  ];

  // SANDWICHES
  const sandwiches = [
    {
      name: 'Viande Hachée Sandwich',
      description: 'Sandwich chaud à la viande hachée, fromage fondu et légumes',
      category: 'Divers',
      dish_type: 'Sandwich',
      flavor: null,
      price: 9,
      image_url: findImage('Divers', 'Sandwich', null),
    },
    {
      name: 'Escalope Panée Sandwich',
      description: 'Sandwich à l\'escalope panée croustillante, salade et sauce',
      category: 'Divers',
      dish_type: 'Sandwich',
      flavor: null,
      price: 7,
      image_url: findImage('Divers', 'Sandwich', null),
    },
    {
      name: 'Thon Sandwich',
      description: 'Sandwich au thon, salade fraîche, tomate et cornichons',
      category: 'Divers',
      dish_type: 'Sandwich',
      flavor: null,
      price: 6,
      image_url: findImage('Divers', 'Sandwich', null),
    },
  ];

  // BURGERS
  const burgers = [
    {
      name: 'Chicken Burger',
      description: 'Burger au poulet croustillant et sauce signature',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 11,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Double Chicken Burger',
      description: 'Burger au double poulet croustillant et sauce signature',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 13,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Beef Burger',
      description: 'Burger au steak de bœuf et sauce signature',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 13,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Double Beef Burger',
      description: 'Burger au double steak de bœuf et sauce signature',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 16,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Friscobite Burger',
      description: 'Burger au poulet croustillant, steak de bœuf et sauce signature',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 16,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Juicy Steak Burger',
      description: 'Burger au filet de bœuf tranché et sauce signature',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 16,
      image_url: findImage('Divers', 'Burger', null),
    },
  ];

  // COMBOS
  const combos = [
    {
      name: 'Mixed Combo',
      description: 'Strips, wings et frites fondues avec fromage',
      category: 'Divers',
      dish_type: 'Combo',
      flavor: null,
      price: 19,
      image_url: null,
    },
    {
      name: 'Wings Combo',
      description: 'Wings de poulet croustillants et frites fondues',
      category: 'Divers',
      dish_type: 'Combo',
      flavor: null,
      price: 11,
      image_url: null,
    },
    {
      name: 'Strips Combo',
      description: 'Strips de poulet croustillants et frites fondues',
      category: 'Divers',
      dish_type: 'Combo',
      flavor: null,
      price: 13,
      image_url: null,
    },
    {
      name: 'Happy Box',
      description: '5 pièces de poulet, sauce et frites fondues',
      category: 'Divers',
      dish_type: 'Combo',
      flavor: null,
      price: 17,
      image_url: null,
    },
    {
      name: 'Chicken Bowl',
      description: 'Bol de poulet croustillant, frites et sauces',
      category: 'Divers',
      dish_type: 'Combo',
      flavor: null,
      price: 8,
      sizes: [{ label: 'Small', price: 8 }, { label: 'Big', price: 14 }],
      image_url: null,
    },
    {
      name: 'Familly Box',
      description: '4 burgers, soda, bowl, 6 wings, 6 strips, sauces et frites fondues',
      category: 'Divers',
      dish_type: 'Combo',
      flavor: null,
      price: 75,
      image_url: null,
    },
  ];

  // BOX
  const boxes = [
    {
      name: 'Box Maxi (5-6 personnes)',
      description: '2 chicken burgers, 2 rolls, 2 pennes, 6 wings, salade César, potatoes, sauces',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 85,
      image_url: null,
    },
    {
      name: 'Duo Box (2 personnes)',
      description: 'Chicken burger, tacos chicken, 2 pennes, strips ou wings, salade César, frites',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 42,
      image_url: null,
    },
    {
      name: 'Mini Box',
      description: '3 mini burgers et 3 mini sandwiches',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 30,
      image_url: null,
    },
    {
      name: 'Solo Box',
      description: 'Chicken sandwich, penne beef sauce rouge avec béchamel et frites fondues',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 18,
      image_url: null,
    },
  ];

  // CRÊPE BOWL (SALÉS)
  const crepeBowlsSavory = [
    {
      name: 'Tonino',
      description: 'Crêpe, fromage, thon, sauce fromagère et harissa',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 9,
      image_url: null,
    },
    {
      name: 'Crunchy Cheese Bowl',
      description: 'Crêpe, fromage, crispy chicken, sauce fromagère, harissa, frites, tomates',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 13,
      image_url: null,
    },
    {
      name: 'El Big Bowl',
      description: 'Fromage, crispy chicken, sauce fromagère, harissa, frites, tomate, jambon, beef',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 16,
      image_url: null,
    },
    {
      name: 'Tunisian Way',
      description: 'Fromage, thon, sauce fromagère, harissa, felfel bar abid, olives, kabbar',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 11,
      image_url: null,
    },
  ];

  // CRÊPE BOWL (SUCRÉS)
  const crepeBowlsSweet = [
    {
      name: 'Much Chocolat',
      description: 'Crêpe, chocolat, chocolat blanc, fruits secs et pépites de chocolat',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 13,
      image_url: null,
    },
    {
      name: 'Frutella',
      description: 'Crêpe au chocolat et aux fruits de saison',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 12,
      image_url: null,
    },
    {
      name: 'Dubai Bowl',
      description: 'Crêpe, pâte de pistache, pistache et chocolat',
      category: 'Divers',
      dish_type: 'Crêpe Bowl',
      flavor: null,
      price: 16,
      image_url: null,
    },
  ];

  // CRÊPES
  const crepes = [
    {
      name: 'Crêpe Poulet Champignons',
      description: 'Crêpe garnie de poulet, champignons et fromage',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 12,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Thon',
      description: 'Crêpe salée au thon et au fromage',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 8,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Jambon',
      description: 'Crêpe salée au jambon et au fromage',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 7,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Viande Hachée',
      description: 'Crêpe salée à la viande hachée et au fromage',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 12,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Friscobite',
      description: 'La crêpe signature de la maison, salée et généreuse',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 11,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Nutella',
      description: 'Crêpe sucrée au Nutella onctueux',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 10,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Chocolat',
      description: 'Crêpe sucrée au chocolat fondant',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 7,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Pistachio',
      description: 'Crêpe sucrée à la crème de pistache',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 16,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe ChocoBanane',
      description: 'Crêpe sucrée au chocolat et à la banane',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 9,
      image_url: findImage('Divers', 'Crêpe', null),
    },
    {
      name: 'Crêpe Morjen',
      description: 'Crêpe sucrée à la crème de morjen (cacahuète)',
      category: 'Divers',
      dish_type: 'Crêpe',
      flavor: null,
      price: 12,
      image_url: findImage('Divers', 'Crêpe', null),
    },
  ];

  // PÂTES
  const pastas = [
    {
      name: 'Penne 4 Fromages',
      description: 'Pennes à la sauce crémeuse aux quatre fromages',
      category: 'Divers',
      dish_type: 'Pâtes',
      flavor: null,
      price: 15,
      image_url: findImage('Divers', 'Pâtes', null),
    },
    {
      name: 'Penne Beef Sauce Rouge avec Béchamel',
      description: 'Pennes au bœuf, sauce tomate et béchamel gratinée',
      category: 'Divers',
      dish_type: 'Pâtes',
      flavor: null,
      price: 20,
      image_url: findImage('Divers', 'Pâtes', null),
    },
  ];

  // SALADES
  const salads = [
    {
      name: 'Salade César Moyenne',
      description: 'Salade César au poulet croustillant, maïs, tomate et sauce',
      category: 'Divers',
      dish_type: 'Salade',
      flavor: null,
      price: 10,
      image_url: null,
    },
    {
      name: 'Salade César Grand',
      description: 'Grande salade César au poulet croustillant, maïs, tomate et sauce',
      category: 'Divers',
      dish_type: 'Salade',
      flavor: null,
      price: 15,
      image_url: null,
    },
  ];

  // TACOS
  const tacos = [
    {
      name: 'Tacos Chicken',
      description: 'Tacos au poulet tendre, légumes frais et sauce',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 10,
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Tacos Beef',
      description: 'Tacos au bœuf, ananas, oignon et coriandre',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 12,
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Tacos Kabeb',
      description: 'Tacos au kebab, viande grillée et sauce',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 12.5,
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Tacos Escalope sur Grillade avec Mozzarella Aarbi',
      description: 'Tacos à l\'escalope grillée et à la mozzarella',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 11.5,
      image_url: findImage('Divers', 'Tacos', null),
    },
  ];

  // LIBANAIS
  const libanais = [
    {
      name: 'Libanais Poulet',
      description: 'Libanais au poulet, salade et sauce',
      category: 'Divers',
      dish_type: 'Libanais',
      flavor: null,
      price: 7.5,
      image_url: findImage('Divers', 'Libanais', null),
    },
    {
      name: 'Libanais Viande Hachée',
      description: 'Libanais à la viande hachée, salade et sauce',
      category: 'Divers',
      dish_type: 'Libanais',
      flavor: null,
      price: 9,
      image_url: findImage('Divers', 'Libanais', null),
    },
    {
      name: 'Libanais Thon',
      description: 'Libanais au thon, salade et sauce',
      category: 'Divers',
      dish_type: 'Libanais',
      flavor: null,
      price: 6.5,
      image_url: findImage('Divers', 'Libanais', null),
    },
    {
      name: 'Libanais Jambon',
      description: 'Libanais au jambon, maïs, salade et sauce',
      category: 'Divers',
      dish_type: 'Libanais',
      flavor: null,
      price: 7,
      image_url: findImage('Divers', 'Libanais', null),
    },
    {
      name: 'Libanais Mixte',
      description: 'Libanais mixte avec plusieurs viandes, salade et sauce',
      category: 'Divers',
      dish_type: 'Libanais',
      flavor: null,
      price: 10,
      image_url: findImage('Divers', 'Libanais', null),
    },
  ];

  // SUPPLÉMENTS
  const supplements = [
    {
      name: 'Supplément Champignon',
      description: 'Supplément champignons',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 2,
      image_url: null,
    },
    {
      name: 'Supplément Œuf',
      description: 'Supplément œuf',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 1.5,
      image_url: null,
    },
    {
      name: 'Supplément Fromage Cheddar',
      description: 'Supplément fromage cheddar',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 3,
      image_url: null,
    },
    {
      name: 'Supplément Fromage Raclette',
      description: 'Supplément fromage raclette',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 3,
      image_url: null,
    },
    {
      name: 'Chicken Wings',
      description: '8 pièces de wings avec sauce signature',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 6,
      image_url: null,
    },
    {
      name: 'Chicken Strips',
      description: '8 pièces de strips avec sauce signature',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 8,
      image_url: null,
    },
    {
      name: 'Frite Fromage Fondu',
      description: 'Frites nappées de fromage fondu',
      category: 'Divers',
      dish_type: 'Supplément',
      flavor: null,
      price: 4,
      image_url: null,
    },
  ];

  // All products grouped
  const allProducts = [
    ...pizzas.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...sandwiches.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...burgers.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...combos.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...boxes.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...crepeBowlsSavory.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...crepeBowlsSweet.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...crepes.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...pastas.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...salads.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...tacos.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...libanais.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...supplements.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
  ];

  console.log(`Creating ${allProducts.length} products...\n`);

  for (const product of allProducts) {
    const { sizes, options, supplements, image_url, ...data } = product;
    
    const created = await prisma.product.create({
      data: {
        ...data,
        sizes: sizes ? sizes : undefined,
        options: options ? options : undefined,
        image_url: image_url || null,
        category: data.category || 'Divers',
        is_available: true,
      },
    });
    console.log(`✅ Created: ${created.name} (${created.price} DT)${created.sizes ? ` - ${JSON.stringify(created.sizes)}` : ''}`);
  }

  console.log('\n✅ Friscobite Restaurant created with all products!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });