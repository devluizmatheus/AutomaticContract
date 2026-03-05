import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { saveAs } from "file-saver";
import type { Client } from "@/types/client";

const CONTRACT_TEMPLATE = `
CONTRATO DE PRESTAÇÃO DE SERVIÇOS

Pelo presente instrumento particular, de um lado EMPRESA XPTO LTDA, inscrita no CNPJ sob nº 00.000.000/0001-00, doravante denominada CONTRATANTE, e de outro lado {Nome}, inscrito(a) no CPF sob nº {CPF}, com e-mail {Email}, doravante denominado(a) CONTRATADO(A), firmam o presente contrato sob as seguintes cláusulas:

Cláusula 1ª – Do Objeto
O presente contrato tem por objeto a prestação de serviços conforme especificações acordadas entre as partes.

Cláusula 2ª – Do Prazo
O prazo de vigência deste contrato será de 12 (doze) meses, contados a partir da data de assinatura.

Cláusula 3ª – Do Valor
Pela prestação dos serviços ora contratados, a CONTRATANTE pagará ao CONTRATADO(A) o valor acordado em proposta comercial anexa.

Data: {Data}

_________________________          _________________________
CONTRATANTE                        {Nome}
`;

function buildDocxFromText(text: string): ArrayBuffer {
  // Minimal .docx built from a template string
  // We create a simple Word XML document
  const content = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
            xmlns:mo="http://schemas.microsoft.com/office/mac/office/2008/main"
            xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
            xmlns:mv="urn:schemas-microsoft-com:mac:vml"
            xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:v="urn:schemas-microsoft-com:vml"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w10="urn:schemas-microsoft-com:office:word"
            xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
            xmlns:sl="http://schemas.openxmlformats.org/schemaLibrary/2006/main"
            xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
            xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"
            xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
            xmlns:lc="http://schemas.openxmlformats.org/drawingml/2006/lockedCanvas"
            xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram">
  <w:body>${text
    .split("\n")
    .map(
      (line) =>
        `<w:p><w:r><w:t xml:space="preserve">${line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</w:t></w:r></w:p>`
    )
    .join("")}
  </w:body>
</w:document>`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const wordRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
</Relationships>`;

  const zip = new PizZip();
  zip.file("[Content_Types].xml", contentTypes);
  zip.file("_rels/.rels", rels);
  zip.file("word/document.xml", content);
  zip.file("word/_rels/document.xml.rels", wordRels);

  return zip.generate({ type: "arraybuffer" });
}

export function generateContractDocx(client: Client): Blob {
  const today = new Date().toLocaleDateString("pt-BR");
  const filledText = CONTRACT_TEMPLATE
    .replace(/{Nome}/g, client.Nome)
    .replace(/{CPF}/g, client.CPF)
    .replace(/{Email}/g, client.Email)
    .replace(/{Data}/g, today);

  const buffer = buildDocxFromText(filledText);
  return new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

export function downloadContract(client: Client) {
  const blob = generateContractDocx(client);
  const safeName = client.Nome.replace(/[^a-zA-Z0-9À-ú ]/g, "_").trim();
  saveAs(blob, `Contrato_${safeName}.docx`);
}

/**
 * If the user uploads a .docx template, use docxtemplater to fill it.
 */
export function generateFromTemplate(
  templateBuffer: ArrayBuffer,
  client: Client
): Blob {
  const today = new Date().toLocaleDateString("pt-BR");
  const zip = new PizZip(templateBuffer);
  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
  });

  doc.render({
    Nome: client.Nome,
    CPF: client.CPF,
    Email: client.Email,
    Data: today,
  });

  const out = doc.getZip().generate({ type: "arraybuffer" });
  return new Blob([out], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
