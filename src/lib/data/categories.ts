import raw from "@data/categories.json";

export type Category = { id: string; label: string };

export const CATEGORIES: Category[] = raw.categories;

/** The Shop also sells things people wouldn't swap. */
export const SHOP_CATEGORIES: Category[] = [{ id: "food", label: "Food and drink" }, ...CATEGORIES];

const byId = new Map(SHOP_CATEGORIES.map((category) => [category.id, category]));

export const isCategory = (id: string) => byId.has(id);

export function categoryLabel(id: string) {
  return byId.get(id)?.label ?? id;
}
