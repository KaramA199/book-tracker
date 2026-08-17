interface BarBreakdownItem {
  label: string;
  count: number;
}

export function BarBreakdown({ items, emptyText }: { items: BarBreakdownItem[]; emptyText: string }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  }

  const max = Math.max(...items.map((item) => item.count));

  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="w-28 shrink-0 truncate text-sm text-muted-foreground">{item.label}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${max === 0 ? 0 : (item.count / max) * 100}%` }}
            />
          </div>
          <span className="w-6 shrink-0 text-right text-sm font-medium text-foreground">{item.count}</span>
        </div>
      ))}
    </div>
  );
}
