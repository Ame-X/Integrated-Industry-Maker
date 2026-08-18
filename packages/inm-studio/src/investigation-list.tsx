import type { IndustrialInvestigationSummary } from "@inm/core";

export function investigationEntryCountLabel(entryCount: number): string {
  return `${entryCount} ${entryCount === 1 ? "entry" : "entries"}`;
}

export function investigationListMeta(item: IndustrialInvestigationSummary): string {
  const entries = investigationEntryCountLabel(item.entryCount);
  return item.lastEntry
    ? `${entries} · ${item.lastEntry.kind} · ${item.lastEntry.author}`
    : `${entries} · NO ENTRIES YET`;
}

export function InvestigationListItem({
  item,
  selected,
  onSelect,
}: {
  item: IndustrialInvestigationSummary;
  selected: boolean;
  onSelect: (investigationId: string) => void;
}) {
  return <button
    className={selected ? "active" : ""}
    onClick={() => onSelect(item.id)}
    data-testid={`investigation-${item.id}`}
  >
    <strong>{item.name}</strong>
    <code className="investigation-list-id">{item.id}</code>
    <small>{item.question}</small>
    <span className="investigation-list-meta" data-testid={`investigation-${item.id}-entries`}>
      {investigationListMeta(item)}
    </span>
  </button>;
}
