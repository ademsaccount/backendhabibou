import { z } from 'zod';

export const idParam = z.object({ id: z.string().min(1) });

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Regex pour numero tunisien normalise: +216 suivi de 8 chiffres (premier 2-9 sauf 0,1,6,8) */
const TN_PHONE_RE = /^\+216[2-579]\d{7}$/;

/** Zod schema pour telephone tunisien valide (entree utilisateur -> normalise) */
const tnPhoneSchema = z
  .string()
  .trim()
  .min(1, 'Numero de telephone requis')
  .transform((val) => {
    // Normalisation cote serveur (sera re-validee par le regex ci-dessous)
    let digits = val.replace(/[\s\-\.\(\)]/g, '');
    if (digits.startsWith('+216')) digits = digits.slice(4);
    else if (digits.startsWith('00216')) digits = digits.slice(5);
    else if (digits.startsWith('216')) digits = digits.slice(3);
    return `+216${digits}`;
  })
  .refine((val) => TN_PHONE_RE.test(val), 'Numero de telephone invalide (8 chiffres, ex: 22 123 456)');

/** Zod schema pour telephone optionnel (null/undefined autorises) */
const optionalTnPhoneSchema = tnPhoneSchema.nullable().optional();

export const registerSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
    password: z.string().min(8, 'Mot de passe : 8 caracteres minimum'),
    full_name: z.string().trim().min(2, 'Nom complet requis'),
    phone: tnPhoneSchema,
    // --- DÉSACTIVÉ : plus de compte livreur (l'admin fait office de livreur unique) ---
    // role: z.enum(['client', 'livreur']).optional(),
    role: z.enum(['client']).optional(),
    // --- FIN DÉSACTIVÉ ---
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
    password: z.string().min(1, 'Mot de passe requis'),
  }),
});

export const refreshSchema = z.object({
  body: z.object({ refresh_token: z.string().min(10, 'Refresh token requis') }),
});

/** Connexion Google native : le client envoie l'ID token obtenu sur l'appareil. */
export const googleLoginSchema = z.object({
  body: z.object({
    idToken: z.string().trim().min(1, 'idToken requis'),
  }),
});

/**
 * Connexion Apple native (iOS) : jeton d'identite + nonce brut (le jeton
 * contient le SHA-256 du nonce), code d'autorisation pour recuperer le
 * refresh token, et nom/email fournis UNIQUEMENT a la premiere connexion.
 */
export const appleLoginSchema = z.object({
  body: z.object({
    identityToken: z.string().trim().min(1, 'identityToken requis'),
    authorizationCode: z.string().trim().min(1).optional(),
    rawNonce: z.string().trim().min(1, 'rawNonce requis'),
    fullName: z.string().trim().max(120).optional(),
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide').optional(),
  }),
});

/** Mot de passe oublie : envoi d'un code a 6 chiffres par email. */
export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
  }),
});

/** Reinitialisation : email + code recu + nouveau mot de passe. */
export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
    code: z.string().trim().regex(/^\d{6}$/, 'Code a 6 chiffres requis'),
    password: z.string().min(8, 'Mot de passe : 8 caracteres minimum'),
  }),
});

/** Verification de l'email a l'inscription : email + code recu. */
export const verifyEmailSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
    code: z.string().trim().regex(/^\d{6}$/, 'Code a 6 chiffres requis'),
  }),
});

/** Renvoi d'un code de verification (toujours 200, anti-enumeration). */
export const resendVerificationSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
  }),
});

export const restaurantsQuery = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  category: z.enum(['restaurant', 'snack', 'epicerie', 'pharmacie', 'tabac']).optional(),
  q: z.string().trim().min(1).optional(),
});

/** GET /restaurants/:id : mode de chargement des produits (additif, 'full' = défaut). */
export const restaurantDetailQuery = z.object({
  include_products: z.enum(['full', 'menu', 'none']).optional(),
});

/** Filtres du catalogue produits (flux Repas / Épicerie / Pharmacie). */
export const productsQuery = z.object({
  // "Par type de plat" : Makloub, Pizza, Fricassé...
  dish_type: z.string().trim().min(1).optional(),
  // Épicerie : produits des commerces de catégorie épicerie
  flow: z.enum(['epicerie', 'pharmacie']).optional(),
  // Épicerie : catégorie produit ("Sauces", "Pastas"...) — chips de l'app client
  category: z.string().trim().min(1).optional(),
  // Pharmacie : produits rattachés à une catégorie de médicaments
  medication_category_id: z.string().trim().min(1).optional(),
  restaurant_id: z.string().trim().min(1).optional(),
  q: z.string().trim().min(1).optional(),
});

/** Types d'adresse sélectionnables (chips icon dans l'app ; label libre à part). */
export const ADDRESS_TYPES = ['home', 'work', 'caffe', 'other'] as const;

export const createAddressSchema = z.object({
  body: z.object({
    label: z.string().trim().min(1, 'Label requis'),
    type: z.enum(ADDRESS_TYPES).optional(),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    address_text: z.string().trim().min(3, 'Adresse requise'),
    /** Rue auto-resolue (la plus proche du point) — envoyée par l'app, jamais saisie. */
    street_name: z.string().trim().optional(),
    /** Bloc geocodage inverse brut (cles Nominatim conservees). */
    geocode: z.record(z.string(), z.string()).optional(),
    is_default: z.boolean().optional(),
  }),
});

export const updateAddressSchema = z.object({
  params: idParam,
  body: z.object({
    label: z.string().trim().min(1).optional(),
    type: z.enum(ADDRESS_TYPES).optional(),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
    address_text: z.string().trim().min(3).optional(),
    street_name: z.string().trim().optional(),
    geocode: z.record(z.string(), z.string()).optional(),
    is_default: z.boolean().optional(),
  }),
});

/**
 * Suppression definitive du compte (Apple 5.1.1(v)).
 * - compte avec mot de passe : `password` obligatoire (verifie par bcrypt) ;
 * - compte Google sans mot de passe : `confirmation` = "DELETE" OU un ID token
 *   Google frais (`idToken`) dont le `sub` correspond au compte.
 */
export const deleteAccountSchema = z.object({
  body: z.object({
    password: z.string().min(1).optional(),
    confirmation: z.string().trim().optional(),
    idToken: z.string().trim().min(1).optional(),
  }),
});

/** Profil : l'utilisateur modifie ses propres nom / téléphone / avatar (+ véhicule livreur). */
export const updateMeSchema = z.object({
  body: z.object({
    full_name: z.string().trim().min(2).optional(),
    phone: optionalTnPhoneSchema,
    avatar_url: z.string().min(1).nullable().optional(),
    vehicle_type: z.string().trim().min(2).max(30).optional(),
  }),
});

/** Création d'un compte livreur par l'admin top. */
export const createLivreurSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().regex(emailRe, 'Email invalide'),
    password: z.string().min(8, 'Mot de passe : 8 caracteres minimum'),
    full_name: z.string().trim().min(2, 'Nom complet requis'),
    phone: z.string().trim().min(6).optional(),
    avatar_url: z.string().min(1).nullable().optional(),
    vehicle_type: z.string().trim().min(2).max(30).optional(),
  }),
});

/* ------------- Demandes spécifiques (texte + photo -> commande directe) ------------- */
export const createCustomRequestSchema = z.object({
  body: z.object({
    description_text: z.string().trim().min(5, 'Decrivez votre besoin (5 caracteres min)'),
    photo_url: z.string().min(1).optional(),
    address_id: z.string().min(1, 'Adresse requise'),
  }),
});

export const createOrderSchema = z.object({
  body: z.object({
    address_id: z.string().min(1, 'Adresse requise'),
    payment_method: z.enum(['card', 'cash']).default('cash'),
    /** Coupon de bienvenue (livraison offerte) — optionnel, ignore par les anciens clients. */
    use_welcome_coupon: z.boolean().optional(),
    items: z
      .array(
        z.object({
          product_id: z.string().min(1),
          quantity: z.number().int().min(1).max(50),
          notes: z.string().max(300).optional(),
          options: z.unknown().optional(),
          // Taille choisie (produit à tailles multiples) — distinct des options.
          size_label: z.string().trim().min(1).max(60).optional(),
        }),
      )
      .min(1),
  }),
});

/* ------------- Paniers sauvegardés (profil : « Saved carts ») ------------- */
/** Ligne du snapshot : mêmes règles que createOrderSchema — la normalisation
 *  `options` (qté 1..MAX_EXTRA_QTY) est refaite côté route, comme pour /orders. */
const savedCartItemSchema = z.object({
  product_id: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
  notes: z.string().max(300).optional(),
  options: z.unknown().optional(),
  size_label: z.string().trim().min(1).max(60).optional(),
});

export const createSavedCartSchema = z.object({
  body: z.object({
    name: z.string().trim().max(30).optional(),
    items: z.array(savedCartItemSchema).min(1).max(30),
  }),
});

export const updateSavedCartSchema = z.object({
  params: idParam,
  body: z
    .object({
      name: z.string().trim().max(30).optional(),
      items: z.array(savedCartItemSchema).min(1).max(30).optional(),
    })
    .refine((body) => body.name !== undefined || body.items !== undefined, {
      message: 'Rien a mettre a jour',
    }),
});

export const rateOrderSchema = z.object({
  params: idParam,
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().max(500).optional(),
  }),
});

/** Message de négociation d'une commande (texte libre ou proposition de prix). */
export const orderMessageSchema = z.object({
  params: idParam,
  body: z
    .object({
      kind: z.enum(['text', 'price']),
      text: z.string().trim().min(1).max(1000).optional(),
      price: z.coerce.number().positive('Prix positif requis').max(100000).optional(),
    })
    .refine((d) => (d.kind === 'text' ? !!d.text : d.price != null), {
      message: 'texte ou prix requis selon le type',
      path: ['text'],
    }),
});

/** Approbation client du prix proposé (reprend le flux normal ensuite). */
export const approvePriceSchema = z.object({
  params: idParam,
  body: z.object({
    price: z.coerce.number().positive('Prix positif requis').max(100000),
    payment_method: z.enum(['card', 'cash']).optional(),
  }),
});

export const orderStatusSchema = z.object({
  params: idParam,
  body: z.object({ status: z.enum(['picked_up', 'on_the_way', 'delivered']) }),
});

export const adminOrderStatusSchema = z.object({
  params: idParam,
  body: z.object({
    status: z.enum(['confirmed', 'preparing', 'picked_up', 'on_the_way', 'delivered', 'cancelled']),
  }),
});

/** Tap livreur sur la carte d'un commerce du pipeline branche (retirer la commande). */
export const orderShopStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1),
    restaurant_id: z.string().min(1),
  }),
  body: z.object({ status: z.enum(['picked_up']) }),
});

// --- DÉSACTIVÉ : gestion de plusieurs livreurs (l'admin fait office de livreur unique) ---
export const assignSchema = z.object({
  params: idParam,
  body: z.object({
    livreur_id: z.string().min(1).optional(),
    auto: z.boolean().optional(),
  }),
});
// --- FIN DÉSACTIVÉ ---

export const locationSchema = z.object({
  body: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    order_id: z.string().optional(),
  }),
});

export const orderStatusFilterQuery = z.object({
  status: z
    .enum(['all', 'pending', 'confirmed', 'preparing', 'picked_up', 'on_the_way', 'delivered', 'cancelled'])
    .optional(),
});

export const customRequestStatusFilterQuery = z.object({
  status: z.enum(['all', 'pending', 'quoted', 'accepted', 'rejected']).optional(),
});

/** Horaires simples "HH:MM" (24h) — consommes par l'app client : { open, close }. */
export const openingHoursSchema = z.object({
  open: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Heure d'ouverture au format HH:MM"),
  close: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Heure de fermeture au format HH:MM"),
});

export const createRestaurantSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2),
    category: z.enum(['restaurant', 'snack', 'epicerie', 'pharmacie', 'tabac']),
    description: z.string().trim().max(1000).optional(),
    logo_url: z.string().min(1).nullable().optional(),
    cover_url: z.string().min(1).nullable().optional(),
    address: z.string().trim().min(3),
    /** Telephone du commerce (affiche sur la carte livreur) ; null/omis = pas de numero. */
    phone: z.string().trim().max(30).nullable().optional(),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    is_open: z.boolean().optional(),
    opening_hours: openingHoursSchema.nullable().optional(),
    /** Fermeture exceptionnelle ISO 8601 (revert automatique passa cette date) ; null = lever la fermeture. */
    temp_closed_until: z.string().datetime({ offset: true }).nullable().optional(),
  }),
});

export const updateRestaurantSchema = z.object({
  params: idParam,
  body: createRestaurantSchema.shape.body.partial(),
});

/** Story d'offre : image + texte optionnel (vidéo désactivée pour l'instant). */
export const createStorySchema = z.object({
  body: z.object({
    restaurant_id: z.string().min(1),
    media_url: z.string().min(1),
    media_type: z.literal('image'),
    text: z.string().trim().max(200).nullable().optional(),
    text_color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale #RRGGBB')
      .nullable()
      .optional(),
    /** Position du texte en fractions d'écran centrées. */
    text_x: z.coerce.number().min(-0.5).max(0.5).nullable().optional(),
    text_y: z.coerce.number().min(-0.5).max(0.5).nullable().optional(),
    text_scale: z.coerce.number().min(0.5).max(3).nullable().optional(),
    /** Durée de diffusion en heures (null = sans limite). */
    duration_hours: z.coerce.number().int().min(1).max(720).nullable().optional(),
  }),
});

export const updateStorySchema = z.object({
  params: idParam,
  body: z.object({
    text: z.string().trim().max(200).nullable().optional(),
    text_color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale #RRGGBB')
      .nullable()
      .optional(),
    text_x: z.coerce.number().min(-0.5).max(0.5).nullable().optional(),
    text_y: z.coerce.number().min(-0.5).max(0.5).nullable().optional(),
    text_scale: z.coerce.number().min(0.5).max(3).nullable().optional(),
    is_active: z.boolean().optional(),
    /** Fin de diffusion ISO 8601 (null = sans limite). */
    expires_at: z.string().datetime({ offset: true }).nullable().optional(),
  }),
});

/** Ingrédient d'un plat : id de catalogue existant OU nouveau nom. */
export const ingredientInput = z
  .object({
    ingredient_id: z.string().trim().min(1).nullable().optional(),
    name: z.string().trim().min(1).nullable().optional(),
    // true = enregistrer dans le catalogue global réutilisable, false = local au produit.
    add_to_catalog: z.boolean().optional(),
    sort_order: z.coerce.number().int().optional(),
  })
  .refine((d) => Boolean(d.ingredient_id) || Boolean(d.name), {
    message: 'ingredient_id ou name requis',
    path: ['name'],
  });

/** Supplément d'un plat (ajout optionnel payant) : id de catalogue OU nouveau nom. */
export const supplementInput = z
  .object({
    supplement_id: z.string().trim().min(1).nullable().optional(),
    name: z.string().trim().min(1).nullable().optional(),
    add_to_catalog: z.boolean().optional(),
    // Prix par défaut du catalogue pour un nouveau supplément.
    default_extra_price: z.coerce.number().min(0).nullable().optional(),
    // Surcharge du prix pour CE produit (null = prix catalogue).
    extra_price_override: z.coerce.number().min(0).nullable().optional(),
    sort_order: z.coerce.number().int().optional(),
  })
  .refine((d) => Boolean(d.supplement_id) || Boolean(d.name), {
    message: 'supplement_id ou name requis',
    path: ['name'],
  });

/** Taille d'un produit (2+ = tailles multiples : Medium/Large/…). */
export const sizeInput = z.object({
  label: z.string().trim().min(1),
  price: z.coerce.number().gt(0),
});

export const createProductSchema = z.object({
  params: idParam,
  body: z.object({
    name: z.string().trim().min(2),
    description: z.string().trim().max(1000).optional(),
    price: z.coerce.number().min(0),
    image_url: z.string().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    dish_type: z.string().trim().min(1).nullable().optional(),
    flavor: z.string().trim().min(1).nullable().optional(),
    medication_category_id: z.string().trim().min(1).nullable().optional(),
    is_available: z.boolean().optional(),
    options: z.unknown().optional(),
    sizes: z.array(sizeInput).min(1).max(20).nullable().optional(),
    ingredients: z.array(ingredientInput).max(80).optional(),
    supplements: z.array(supplementInput).max(80).optional(),
  }),
});

export const updateProductSchema = z.object({
  params: idParam,
  body: z
    .object({
      name: z.string().trim().min(2).optional(),
      description: z.string().trim().max(1000).optional(),
      price: z.coerce.number().min(0).optional(),
      image_url: z.string().min(1).nullable().optional(),
      category: z.string().trim().min(1).optional(),
      dish_type: z.string().trim().min(1).nullable().optional(),
      flavor: z.string().trim().min(1).nullable().optional(),
      medication_category_id: z.string().trim().min(1).nullable().optional(),
      is_available: z.boolean().optional(),
      options: z.unknown().nullable().optional(),
      sizes: z.array(sizeInput).min(1).max(20).nullable().optional(),
      ingredients: z.array(ingredientInput).max(80).optional(),
      supplements: z.array(supplementInput).max(80).optional(),
    }),
});

/* ------------- Catalogues globaux (ingrédients / suppléments) — admin ------------- */

export const createIngredientSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Nom requis'),
    in_catalog: z.boolean().optional(),
  }),
});

export const createSupplementSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Nom requis'),
    default_extra_price: z.coerce.number().min(0).optional(),
    in_catalog: z.boolean().optional(),
  }),
});

/* ------------- Garnitures au niveau commerce (salades / sauces / supplements) ------------- */

/**
 * Un item de garniture shop référence la ligne du CATALOGUE GLOBAL :
 * soit `id` (catalog_id), soit `name` (find-or-create par nom normalisé —
 * l'import de menu ne connaît que des noms).
 */
export const restaurantExtraItemInput = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(1).optional(),
  })
  .refine((row) => Boolean(row.id || row.name), { message: 'id ou name requis' });

/** Supplement du shop : prix 0.5 par defaut, plafonne a 100 DT. */
export const restaurantSupplementInput = restaurantExtraItemInput
  .extend({
    extra_price: z.coerce.number().min(0).max(100).optional(),
    for_fricasse: z.boolean().optional(),
  });

/** Sauce du shop (gratuite, jamais tarifée). */
export const restaurantSauceInput = restaurantExtraItemInput;

/** Salade du shop (garniture fraîche : gratuite, jamais tarifée). */
export const restaurantSaladInput = restaurantExtraItemInput;

/**
 * Payload des garnitures d'un commerce : chaque liste est OPTIONNELLE.
 * Présente = REPLACE-ALL de cette liste (dédupe après résolution du
 * catalogue par id) ;
 * absente = la liste existante est laissée STRICTEMENT intouchée (un client
 * qui ne connaît pas les salades ne peut jamais les effacer par accident).
 */
export const updateRestaurantExtrasSchema = z.object({
  params: idParam,
  body: z.object({
    supplements: z.array(restaurantSupplementInput).max(200).optional(),
    sauces: z.array(restaurantSauceInput).max(200).optional(),
    salads: z.array(restaurantSaladInput).max(200).optional(),
  }),
});

/* ------------- Catalogue global des garnitures (sauces / salades / supplements) ------------- */

export const extrasCatalogTypeParam = z.object({
  type: z.enum(['sauces', 'salads', 'supplements']),
});

export const extrasCatalogItemParams = z.object({
  type: z.enum(['sauces', 'salads', 'supplements']),
  // ATTENTION : idParam est une ENVELOPPE ({ id: string }) — l'imbriquer
  // comme `id: idParam` exigerait params.id = { id } (objet), alors que
  // Express fournit toujours une chaîne. On aplatit sa forme ici.
  ...idParam.shape,
});

export const findOrCreateExtrasCatalogItemSchema = z.object({
  params: extrasCatalogTypeParam,
  body: z.object({
    name: z.string().trim().min(1, 'Nom requis').max(120),
    // Image optionnelle : renseignée seulement si la ligne n'a pas encore d'image.
    image_url: z.string().min(1).nullable().optional(),
  }),
});

export const updateExtrasCatalogItemSchema = z.object({
  params: extrasCatalogItemParams,
  body: z
    .object({
      name: z.string().trim().min(1, 'Nom requis').max(120).optional(),
      image_url: z.string().min(1).nullable().optional(),
    })
    .refine((body) => body.name !== undefined || body.image_url !== undefined, {
      message: 'name ou image_url requis',
    }),
});

/* ------------- Catégories de médicaments (flux Pharmacie, admin) ------------- */

export const createMedicationCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2),
    description: z.string().trim().max(300).optional(),
    icon: z.string().trim().max(60).optional(),
    sort_order: z.coerce.number().int().optional(),
    is_active: z.boolean().optional(),
  }),
});

export const updateMedicationCategorySchema = z.object({
  params: idParam,
  body: createMedicationCategorySchema.shape.body.partial(),
});

/* ------------- Categorisation specialites (ecran Restaurants client, admin) ------------- */

// slug = cle STABLE identique aux identifiants historiques de l'app
// (fast_food, burger, pizza, plats) : ne jamais en changer une fois publie.
export const createCategorySchema = z.object({
  body: z.object({
    slug: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[a-z0-9_]+$/, 'slug : minuscules, chiffres et underscores uniquement (a-z 0-9 _)'),
    name_fr: z.string().trim().min(1).max(60),
    name_en: z.string().trim().min(1).max(60),
    name_aeb: z.string().trim().min(1).max(60),
    position: z.coerce.number().int().min(0).optional(),
    is_active: z.boolean().optional(),
    /** Lien vers la bibliotheque de medias ; null = delier (GIF retire). */
    media_asset_id: z.string().min(1).nullable().optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: idParam,
  body: createCategorySchema.shape.body.partial(),
});

/** Reordonnancement complet : liste des ids dans l'ordre d'affichage. */
export const reorderCategoriesSchema = z.object({
  body: z.object({
    ids: z.array(z.string().trim().min(1)).min(1).max(200),
  }),
});

/** Édition d'un livreur par l'admin top (profil + véhicule + activation). */
export const updateLivreurSchema = z.object({
  params: idParam,
  body: z.object({
    full_name: z.string().trim().min(2).optional(),
    phone: z.string().trim().min(6).nullable().optional(),
    avatar_url: z.string().min(1).nullable().optional(),
    vehicle_type: z.string().trim().min(2).max(30).optional(),
    role: z.enum(['livreur', 'client']).optional(),
  }),
});

/* ------------- Push notifications (app sudo_habichou + habichou) ------------- */

// push_token: null = désinscription du jeton.
// locale: langue du client pour localiser les pushes (optionnel, fr | en | aeb).
export const pushTokenSchema = z.object({
  body: z.object({
    push_token: z.string().trim().min(1).max(300).nullable(),
    locale: z.enum(['fr', 'en', 'aeb']).optional(),
  }),
});
