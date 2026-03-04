import * as XLSX from 'xlsx';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function generateExport(clientId: string, format: 'xlsx' | 'csv'): Promise<Buffer> {
  const client = await prisma.client.findUnique({
    where: { id: clientId },
    include: {
      tools: {
        include: { analysisResult: true },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!client) throw new Error('Mandant nicht gefunden');

  const headers = [
    '#', 'Produkt-URL', 'Produktname', 'Version',
    'Skala 1', 'Skala 2', 'Skala 3', 'Skala 4', 'Skala 5',
    'Gewichteter Ø', 'Analyse-ID', 'KI-Zusammenfassung', 'Risikoeinstufung',
    'Maßnahme 1', 'Maßnahme 2', 'Maßnahme 3', 'Maßnahme 4', 'Status',
  ];

  const rows = client.tools.map((tool, idx) => {
    const r = tool.analysisResult;
    return [
      idx + 1,
      tool.productUrl,
      tool.productName,
      tool.version,
      tool.scale1 ?? '',
      tool.scale2 ?? '',
      tool.scale3 ?? '',
      tool.scale4 ?? '',
      tool.scale5 ?? '',
      r?.weightedAvg?.toFixed(2) ?? '',
      r?.analysisId ?? '',
      r?.aiSummary ?? '',
      r?.riskLevel ?? '',
      r?.mitigation1 ?? '',
      r?.mitigation2 ?? '',
      r?.mitigation3 ?? '',
      r?.mitigation4 ?? '',
      r?.status ?? '',
    ];
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = [
    { wch: 4 }, { wch: 30 }, { wch: 25 }, { wch: 12 },
    { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 8 },
    { wch: 14 }, { wch: 16 }, { wch: 50 }, { wch: 14 },
    { wch: 40 }, { wch: 40 }, { wch: 40 }, { wch: 40 }, { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'EMPOWER AI Risikoanalyse');

  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(ws);
    return Buffer.from('\uFEFF' + csv, 'utf-8');
  }

  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}
