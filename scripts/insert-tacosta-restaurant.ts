import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating Tacosta Restaurant...\n');

  // First, check if restaurant already exists
  const existing = await prisma.restaurant.findFirst({
    where: { name: 'Tacosta Restaurant' },
  });

  if (existing) {
    console.log('Restaurant already exists:', existing.id);
    return;
  }

  // Create restaurant
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'Tacosta Restaurant',
      category: 'restaurant',
      description: 'Burgers, tacos, malfouf, box et salades fraîches',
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

  // BURGERS
  const burgers = [
    {
      name: 'Chicken Burger',
      description: 'Burger au poulet tendre, salade fraîche, tomate et sauce maison dans un pain moelleux',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 12,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Beef Burger',
      description: 'Burger au steak haché, salade, tomate et sauce burger dans un pain moelleux',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 13,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Crispy Burger',
      description: 'Burger au poulet croustillant, salade, tomate et sauce, dans un pain moelleux',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 11,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Double Burger',
      description: 'Burger avec deux steaks hachés, salade, tomate et sauce burger onctueuse',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 15,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Cheese Burger',
      description: 'Burger au steak haché, fromage fondu, salade, tomate et sauce dans un pain moelleux',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 14,
      image_url: findImage('Divers', 'Burger', null),
    },
    {
      name: 'Double Cheese Burger',
      description: 'Burger avec deux steaks hachés, double fromage fondu, salade, tomate et sauce',
      category: 'Divers',
      dish_type: 'Burger',
      flavor: null,
      price: 16,
      image_url: findImage('Divers', 'Burger', null),
    },
  ];

  // TACOS
  const tacos = [
    {
      name: 'Crispy Taco',
      description: 'Tacos au poulet croustillant, fromage fondu et sauce maison, galette dorée',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 10,
      sizes: [{ label: 'Standard', price: 10 }, { label: 'XL', price: 17 }],
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Mexicano Taco',
      description: 'Tacos à la viande, sauce mexicaine épicée, fromage fondu et frites',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 13,
      sizes: [{ label: 'Standard', price: 13 }, { label: 'XL', price: 20 }],
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Hawaiian Taco',
      description: 'Tacos au poulet et à l\'ananas, fromage fondu et sauce douce, galette dorée',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 12,
      sizes: [{ label: 'Standard', price: 12 }, { label: 'XL', price: 18 }],
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Tacos Kabeb',
      description: 'Tacos au kebab, viande grillée, fromage fondu et sauce au choix, avec frites',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 13,
      sizes: [{ label: 'Standard', price: 13 }, { label: 'XL', price: 18 }],
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Chawarma Tacos',
      description: 'Tacos à la chawarma, viande marinée, fromage fondu et sauce ail, avec frites',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 11,
      sizes: [{ label: 'Standard', price: 11 }, { label: 'XL', price: 16 }],
      image_url: findImage('Divers', 'Tacos', null),
    },
    {
      name: 'Chicken Taco',
      description: 'Tacos au poulet tendre, fromage fondu et sauce maison, galette dorée',
      category: 'Divers',
      dish_type: 'Tacos',
      flavor: null,
      price: 10,
      sizes: [{ label: 'Standard', price: 10 }, { label: 'XL', price: 16 }],
      image_url: findImage('Divers', 'Tacos', null),
    },
  ];

  // MALFOUF
  const malfoufs = [
    {
      name: 'Malfouf Escalope',
      description: 'Malfouf à l\'escalope, salade fraîche, tomate et sauce, roulé dans du pain chaud',
      category: 'Divers',
      dish_type: 'Malfouf',
      flavor: null,
      price: 8,
      image_url: null,
    },
    {
      name: 'Malfouf Chawarma',
      description: 'Malfouf à la chawarma, salade fraîche, tomate et sauce, roulé dans du pain chaud',
      category: 'Divers',
      dish_type: 'Malfouf',
      flavor: null,
      price: 9,
      image_url: null,
    },
    {
      name: 'Malfouf Thon',
      description: 'Malfouf au thon, salade fraîche, tomate et mayonnaise, roulé dans du pain chaud',
      category: 'Divers',
      dish_type: 'Malfouf',
      flavor: null,
      price: 7,
      image_url: null,
    },
    {
      name: 'Malfouf Salami',
      description: 'Malfouf au salami, salade fraîche, tomate et sauce, roulé dans du pain chaud',
      category: 'Divers',
      dish_type: 'Malfouf',
      flavor: null,
      price: 8.5,
      image_url: null,
    },
    {
      name: 'Malfouf Crispy',
      description: 'Malfouf au poulet croustillant, salade, tomate et sauce, roulé dans du pain chaud',
      category: 'Divers',
      dish_type: 'Malfouf',
      flavor: null,
      price: 9.5,
      image_url: null,
    },
    {
      name: 'Malfouf Special',
      description: 'Malfouf spécial de la maison, garniture généreuse, salade et sauce, pain chaud',
      category: 'Divers',
      dish_type: 'Malfouf',
      flavor: null,
      price: 12,
      image_url: null,
    },
  ];

  // BOX
  const boxes = [
    {
      name: 'Mexican Box',
      description: 'Box mexicaine avec poulet épicé, frites, salade et sauce, servie bien chaude',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 18,
      image_url: null,
    },
    {
      name: 'Box de poulet frit',
      description: 'Box de poulet frit croustillant, servi avec frites, salade et sauce',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 15,
      image_url: null,
    },
    {
      name: 'Box de poulet grillé',
      description: 'Box de poulet grillé tendre et juteux, servi avec frites, salade et sauce',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 16,
      image_url: null,
    },
    {
      name: 'Box de poulet épicé',
      description: 'Box de poulet épicé au goût relevé, servi avec frites, salade et sauce',
      category: 'Divers',
      dish_type: 'Box',
      flavor: null,
      price: 17,
      image_url: null,
    },
  ];

  // SALADES
  const salads = [
    {
      name: 'Salade Vert',
      description: 'Salade verte fraîche : laitue, tomate, concombre et vinaigrette maison',
      category: 'Divers',
      dish_type: 'Salade',
      flavor: null,
      price: 7,
      image_url: null,
    },
    {
      name: 'Salade Poulet',
      description: 'Salade fraîche au poulet grillé, laitue, tomate, concombre et vinaigrette',
      category: 'Divers',
      dish_type: 'Salade',
      flavor: null,
      price: 12,
      image_url: null,
    },
    {
      name: 'Salade Croquante',
      description: 'Salade croquante au poulet pané, laitue, tomate, maïs et sauce légère',
      category: 'Divers',
      dish_type: 'Salade',
      flavor: null,
      price: 13,
      image_url: null,
    },
    {
      name: 'Salade César',
      description: 'Salade César au poulet, laitue, parmesan, croûtons et sauce césar',
      category: 'Divers',
      dish_type: 'Salade',
      flavor: null,
      price: 14,
      image_url: null,
    },
  ];

  // BOISSONS
  const drinks = [
    {
      name: 'Boisson gazeuse',
      description: 'Boisson gazeuse rafraîchissante, servie bien fraîche',
      category: 'Boisson',
      dish_type: 'Boisson',
      flavor: null,
      price: 2,
      image_url: null,
    },
    {
      name: 'Eau minérale 0.5 L',
      description: 'Eau minérale naturelle en bouteille de 50 cl, idéale pour vous désaltérer',
      category: 'Boisson',
      dish_type: 'Boisson',
      flavor: null,
      price: 1,
      image_url: null,
    },
    {
      name: 'Eau minérale 1 L',
      description: 'Eau minérale naturelle en bouteille de 1 L, idéale pour vous désaltérer',
      category: 'Boisson',
      dish_type: 'Boisson',
      flavor: null,
      price: 1.5,
      image_url: null,
    },
  ];

  // All products grouped
  const allProducts = [
    ...burgers.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...tacos.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...malfoufs.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...boxes.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...salads.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
    ...drinks.map(p => ({ ...p, restaurant_id: restaurant.id, is_available: true })),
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

  console.log('\n✅ Tacosta Restaurant created with all products!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });