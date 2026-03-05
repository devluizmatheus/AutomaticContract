import { Users, FileCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface SummaryCardsProps {
  total: number;
  generated: number;
}

const cards = [
  { key: "total", label: "Total de Clientes", icon: Users, color: "text-primary" },
  { key: "generated", label: "Contratos Gerados", icon: FileCheck, color: "text-success" },
] as const;

export function SummaryCards({ total, generated }: SummaryCardsProps) {
  const values = { total, generated };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
      {cards.map((c) => (
        <Card key={c.key} className="shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <div className={`rounded-lg bg-accent p-3 ${c.color}`}>
              <c.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="text-2xl font-semibold">{values[c.key]}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
