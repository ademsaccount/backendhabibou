/**
 * Catalogue des codes d'erreur **stables**.
 *
 * Contrat client : les apps (habichou / sudo_habichou) traduisent localement via
 * `errors.codes.<CODE>` et n'affichent le message serveur qu'en secours. Toute
 * nouvelle erreur doit donc être ajoutée ici AVANT d'être utilisée — le type
 * `ErrorCode` est branché sur les helpers de `errors.ts` et refuse tout code inconnu.
 *
 * Règles :
 * - un code ne change jamais de sens (on en crée un nouveau à la place) ;
 * - snake_case majuscules, préfixe métier explicite quand c'est utile (`PRODUCT_*`) ;
 * - le champ `message` reste du texte lisible (français) pour les logs et le debug,
 *   il n'est plus la source de vérité pour l'affichage.
 */
export const ERROR_CODES = [
  // génériques / transport
  'BAD_REQUEST',
  'VALIDATION_ERROR',
  'UNAUTHORIZED',
  'INVALID_TOKEN',
  'INVALID_REFRESH_TOKEN',
  'REFRESH_EXPIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'NOT_IMPLEMENTED',
  'CONFLICT',
  'ALREADY_EXISTS',
  'INTERNAL_ERROR',
  'DATABASE_UNAVAILABLE',
  'UPLOAD_FAILED',
  'UPLOADS_DISABLED',
  'FILE_REQUIRED',
  'INVALID_FILE_TYPE',
  // medias de categories (GIF specialites)
  'MEDIA_TYPE_UNSUPPORTED',
  'MEDIA_TOO_LARGE',
  'MEDIA_TOO_HEAVY',
  'MEDIA_INVALID',
  'MEDIA_IN_USE',
  'CATEGORY_NOT_FOUND',
  // auth
  'USER_NOT_FOUND',
  'EMAIL_TAKEN',
  // mot de passe oublie : aucune adresse de la requete ne lie a un compte
  'EMAIL_NOT_FOUND',
  'INVALID_CREDENTIALS',
  'ROLE_DISABLED',
  'ADMIN_ACCOUNT_PROTECTED',
  'GOOGLE_ACCOUNT',
  'GOOGLE_ACCOUNT_LINKED',
  'INVALID_GOOGLE_TOKEN',
  'APPLE_ACCOUNT_LINKED',
  'INVALID_APPLE_TOKEN',
  'INVALID_RESET_CODE',
  'INVALID_VERIFICATION_CODE',
  'EMAIL_NOT_VERIFIED',
  'MAIL_UNAVAILABLE',
  'TOO_MANY_REQUESTS',
  // téléphone obligatoire pour comptes Google/Apple
  'PHONE_REQUIRED',
  // suppression de compte (Apple 5.1.1(v))
  'ACTIVE_ORDER',
  'REAUTH_REQUIRED',
  // catalogue / commerce
  'MEDICATION_CATEGORY_NOT_FOUND',
  'INGREDIENT_NOT_FOUND',
  'SUPPLEMENT_NOT_FOUND',
  'SAUCE_NOT_FOUND',
  'SALAD_NOT_FOUND',
  'SAUCE_NAME_TAKEN',
  'SALAD_NAME_TAKEN',
  'SUPPLEMENT_NAME_TAKEN',
  'HAS_ORDERS',
  'HAS_PRODUCTS',
  // commande
  'EMPTY_CART',
  'INVALID_ITEMS',
  'INVALID_QUANTITY',
  'MULTI_RESTAURANT',
  'PRODUCT_NOT_FOUND',
  'PRODUCT_UNAVAILABLE',
  'SIZE_NOT_FOUND',
  'RESTAURANT_CLOSED',
  'ORDER_EXISTS',
  'ORDER_CLOSED',
  'INVALID_TRANSITION',
  'CANNOT_CANCEL',
  'NOT_DELIVERED',
  'ALREADY_REVIEWED',
  'NOT_CARD_PAYMENT',
  'ALREADY_PAID',
  'NO_LIVREUR',
  'NOT_LIVREUR',
  // adresse
  'ADDRESS_IN_USE',
  // demande spécifique
  'NOT_QUOTED',
  'REQUEST_CLOSED',
  'REQUEST_NOT_ACCEPTED',
  // négociation prix (demandes spécifiques)
  'NO_PROPOSAL',
  'PRICE_MISMATCH',
  'PRICE_FORBIDDEN',
  'CHAT_CLOSED',
  // diffusion d'appel aux livreurs
  'DIFFUSE_EMPTY',
  'NOT_DIFFUSABLE',
  'ORDER_TAKEN',
  'NOT_OFFERED',
  'ORDER_OWNED_BY_LIVREUR',
  'LIVREUR_HAS_ACTIVE_ORDERS',
  'NOT_CLAIMED',
  'NOT_RECLAIMABLE',
  // panier sauvegarde
  'SAVED_CART_LIMIT',
  'SAVED_CART_NOT_FOUND',
  // coupon (bienvenue)
  'COUPON_NOT_FOUND',
  'COUPON_ALREADY_USED',
  'COUPON_NOT_APPLICABLE',
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export const ERROR_CODE_SET: ReadonlySet<string> = new Set(ERROR_CODES);

export function isErrorCode(value: string): value is ErrorCode {
  return ERROR_CODE_SET.has(value);
}
