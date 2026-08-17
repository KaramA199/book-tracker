import { Card, CardContent } from "@/components/ui/card";

export function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-0">
      <CardContent className="flex flex-col gap-1 p-4">
        <p className="text-2xl font-semibold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}
