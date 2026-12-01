/** Cache tags used by public queries and invalidated by admin mutations. */
export const TAGS = {
  products: "products",
  categories: "categories",
  brands: "brands",
  collections: "collections",
  homepage: "homepage",
  settings: "settings",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];
