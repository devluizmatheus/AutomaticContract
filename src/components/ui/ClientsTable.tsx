import { Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Client } from "@/types/client";

interface ClientsTableProps {
  clients: Client[];
  onPreview: (client: Client) => void;
  onDownload: (client: Client) => void;
}

const statusConfig = {
  pendente: { label: "Pendente", variant: "outline" as const },
  gerado: { label: "Gerado", variant: "default" as const },
  erro: { label: "Erro", variant: "destructive" as const },
};

export function ClientsTable({ clients, onPreview, onDownload }: ClientsTableProps) {
  if (clients.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
        Nenhum dado importado. Faça o upload de uma planilha Excel.
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Nome</TableHead>
            <TableHead>CPF</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => {
            const st = statusConfig[client.status];
            return (
              <TableRow key={client.id}>
                <TableCell className="font-medium">{client.Nome}</TableCell>
                <TableCell className="font-mono text-sm">{client.CPF}</TableCell>
                <TableCell>{client.Email}</TableCell>
                <TableCell>
                  <Badge variant={st.variant}>{st.label}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" onClick={() => onPreview(client)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => onDownload(client)}
                      disabled={client.status !== "gerado"}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
