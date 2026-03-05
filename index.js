const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const xlsx = require('xlsx');

// 1. Caminhos dos arquivos
const planihaPath = path.resolve(__dirname, 'Book.xlsx');
const modeloPath = path.resolve(__dirname, 'Contrato.docx');
const pastaSaida = path.resolve(__dirname, 'contratos_gerados');

// Cria a pasta de saída se ela não existir
if (!fs.existsSync(pastaSaida)) {
    fs.mkdirSync(pastaSaida);
}

// 2. Lendo a planilha do Excel
const workbook = xlsx.readFile(planihaPath);
const sheetName = workbook.SheetNames[0]; // Pega a primeira aba da planilha
const clientes = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

console.log(`Foram encontrados ${clientes.length} registros na planilha. Gerando contratos...`);

// 3. Processando cada linha da planilha
clientes.forEach((cliente) => {
    try {
        // Carrega o arquivo do Word em binário
        const content = fs.readFileSync(modeloPath, 'binary');
        const zip = new PizZip(content);
        
        // Inicializa o docxtemplater
        const doc = new Docxtemplater(zip, { 
            paragraphLoop: true, 
            linebreaks: true 
        });

        // 4. Injeta os dados da planilha no documento
        // O docxtemplater vai procurar por {Nome}, {CPF}, etc., no Word
        doc.render(cliente);

        // 5. Gera o arquivo final
        const buffer = doc.getZip().generate({ type: 'nodebuffer' });
        
        // Salva o novo contrato usando o nome do cliente no título
        const nomeArquivo = `Contrato_${cliente.Nome.replace(/[^a-zA-Z0-9]/g, '_')}.docx`;
        fs.writeFileSync(path.join(pastaSaida, nomeArquivo), buffer);
        
        console.log(`✅ Contrato gerado: ${nomeArquivo}`);

    } catch (error) {
        console.error(`❌ Erro ao gerar contrato para ${cliente.Nome}:`, error);
    }
});

console.log('Processo finalizado!');