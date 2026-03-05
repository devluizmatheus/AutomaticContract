import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { Client } from "@/types/client";

interface ContractPreviewProps {
  client: Client | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContractPreview({ client, open, onOpenChange }: ContractPreviewProps) {
  if (!client) return null;

  const today = new Date().toLocaleDateString("pt-BR");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Preview do Contrato</DialogTitle>
        </DialogHeader>

        <div className="mt-4 rounded-lg border bg-card p-8 font-serif text-sm leading-relaxed space-y-4">
          <h2 className="text-center text-lg font-bold uppercase tracking-wide">
            Contrato de Prestação de Serviços
          </h2>

          <Separator />

          <p>
            Pelo presente instrumento particular, de um lado{" "}
            <strong>EMPRESA XPTO LTDA</strong>, inscrita no CNPJ sob nº
            00.000.000/0001-00, doravante denominada <strong>CONTRATANTE</strong>, e de
            outro lado <strong>{client.Nome}</strong>, inscrito(a) no CPF sob nº{" "}
            <strong>{client.CPF}</strong>, com e-mail{" "}
            <strong>{client.Email}</strong>, doravante denominado(a){" "}
            <strong>CONTRATADO(A)</strong>, firmam o presente contrato sob as seguintes
            cláusulas:
          </p>

          <div>
            <h3 className="font-bold">Cláusula 1ª – Do Objeto</h3>
            <p>
              O presente contrato tem por objeto a prestação de serviços conforme
              especificações acordadas entre as partes.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Cláusula 2ª – Do Prazo</h3>
            <p>
              O prazo de vigência deste contrato será de 12 (doze) meses, contados a
              partir da data de assinatura.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Cláusula 3ª – Do Valor</h3>
            <p>
              Pela prestação dos serviços ora contratados, a CONTRATANTE pagará ao
              CONTRATADO(A) o valor acordado em proposta comercial anexa.
            </p>
          </div>

          <Separator />

          <div className="flex justify-between pt-4">
            <div className="text-center">
              <div className="mb-1 w-48 border-t border-foreground" />
              <p className="font-medium">CONTRATANTE</p>
            </div>
            <div className="text-center">
              <div className="mb-1 w-48 border-t border-foreground" />
              <p className="font-medium">{client.Nome}</p>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground pt-2">
            Data: {today}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
