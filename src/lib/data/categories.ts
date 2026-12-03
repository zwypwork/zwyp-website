import raw from "@data/categories.json";

export type Category = { id: string; label: string };

export const CATEGORIES: Category[] = raw.categories;

const byId = new Map(CATEGORIES.map((category) => [category.id, category]));

export function categoryLabel(id: string) {
  return byId.get(id)?.label ?? id;
}
