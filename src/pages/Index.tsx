import { useState, useCallback } from "react";
import * as XLSX from "xlsx";
import { FileText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { SummaryCards } from "@/components/SummaryCards";
import { FileUploadZone } from "@/components/FileUploadZone";
import { ClientsTable } from "@/components/ClientsTable";
import { ContractPreview } from "@/components/ContractPreview";
import { downloadContract } from "@/lib/generateContract";
import type { Client } from "@/types/client";

export default function Index() {
  const [clients, setClients] = useState<Client[]>([]);
  const [previewClient, setPreviewClient] = useState<Client | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  const generated = clients.filter((c) => c.status === "gerado").length;
  const pending = clients.filter((c) => c.status === "pendente").length;

  const handleFileSelect = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

        const parsed: Client[] = rows.map((row, i) => ({
          id: `client-${i}`,
          Nome: row.Nome || row.nome || "",
          CPF: row.CPF || row.cpf || "",
          Email: row.Email || row.email || "",
          status: "pendente",
        }));

        setClients(parsed);
      } catch {
        toast({
          title: "Erro ao ler planilha",
          description: "Verifique se o arquivo é um Excel válido.",
          variant: "destructive",
        });
      }
    };
    reader.readAsArrayBuffer(file);
  }, [toast]);

  const generateAll = useCallback(() => {
    setGenerating(true);
    try {
      const pendingClients = clients.filter((c) => c.status === "pendente");
      pendingClients.forEach((client) => {
        downloadContract(client);
      });
      setClients((prev) =>
        prev.map((c) => (c.status === "pendente" ? { ...c, status: "gerado" } : c))
      );
      toast({
        title: "✅ Contratos gerados com sucesso!",
        description: `${pendingClients.length} contrato(s) foram gerados e baixados.`,
      });
    } catch {
      toast({
        title: "Erro ao gerar contratos",
        description: "Ocorreu um erro durante a geração.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  }, [clients, toast]);

  const handlePreview = useCallback((client: Client) => {
    setPreviewClient(client);
    setPreviewOpen(true);
  }, []);

  const handleDownload = useCallback(
    (client: Client) => {
      try {
        downloadContract(client);
        toast({
          title: "Download iniciado",
          description: `Contrato de ${client.Nome} está sendo baixado.`,
        });
      } catch {
        toast({
          title: "Erro no download",
          description: `Não foi possível gerar o contrato de ${client.Nome}.`,
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-3 px-6">
          <FileText className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-semibold">Gerador de Contratos</h1>
        </div>
      </header>

      <main className="container px-6 py-8 space-y-6">
        {/* Summary */}
        <SummaryCards total={clients.length} generated={generated} />

        {/* Upload */}
        <FileUploadZone onFileSelect={handleFileSelect} />

        {/* Actions bar */}
        {clients.length > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {clients.length} registro(s) importados
            </p>
            <Button onClick={generateAll} disabled={pending === 0 || generating}>
              <Sparkles className="mr-2 h-4 w-4" />
              {generating ? "Gerando..." : "Gerar Todos os Contratos"}
            </Button>
          </div>
        )}

        {/* Table */}
        <ClientsTable
          clients={clients}
          onPreview={handlePreview}
          onDownload={handleDownload}
        />
      </main>

      {/* Preview modal */}
      <ContractPreview
        client={previewClient}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />
    </div>
  );
}
