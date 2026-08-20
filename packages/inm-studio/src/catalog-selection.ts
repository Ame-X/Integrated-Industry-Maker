export interface CatalogSearchable {
  id: string;
  name: string;
  description: string;
  tags: string[];
}

export function filterCatalogItems<T extends CatalogSearchable>(baseItems: readonly T[], search: string): T[] {
  const query = search.trim().toLowerCase();
  if (!query) return [...baseItems];
  return baseItems.filter((asset) =>
    `${asset.id} ${asset.name} ${asset.description} ${asset.tags.join(" ")}`.toLowerCase().includes(query)
  );
}

/** Visible catalog card. An empty filter never falls through to the unfiltered first row. */
export function selectCatalogAsset<T extends { id: string }>(items: readonly T[], selectedId: string): T | undefined {
  return items.find((asset) => asset.id === selectedId) ?? items[0];
}
