import { PrismaClient } from '@prisma/client';
import { analyzeToolWithClaude } from './claudeService';
import { analyzeEuAiAct } from './euAiActAnalyzer';

const prisma = new PrismaClient();

export interface AnalysisProgress {
  status: 'idle' | 'running' | 'complete' | 'error';
  currentTool: number;
  totalTools: number;
  currentToolName?: string;
  error?: string;
}

const progressMap = new Map<string, AnalysisProgress>();

export function getProgress(clientId: string): AnalysisProgress {
  return progressMap.get(clientId) || { status: 'idle', currentTool: 0, totalTools: 0 };
}

function calcWeightedAvg(values: number[]): number {
  if (values.length === 0) return 0;
  const sumSq = values.reduce((acc, v) => acc + v * v, 0);
  const sum = values.reduce((acc, v) => acc + v, 0);
  return sum === 0 ? 0 : sumSq / sum;
}

function generateAnalysisId(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `EMP-${year}-${random}`;
}

export async function runAnalysis(clientId: string): Promise<void> {
  const progress: AnalysisProgress = { status: 'running', currentTool: 0, totalTools: 0 };
  progressMap.set(clientId, { ...progress });

  try {
    const tools = await prisma.tool.findMany({
      where: { clientId },
      orderBy: { sortOrder: 'asc' },
    });

    progress.totalTools = tools.length;
    progressMap.set(clientId, { ...progress });

    await prisma.client.update({ where: { id: clientId }, data: { status: 'ANALYZING' } });

    for (let i = 0; i < tools.length; i++) {
      const tool = tools[i];
      progress.currentTool = i + 1;
      progress.currentToolName = tool.productName;
      progressMap.set(clientId, { ...progress });

      try {
        // Collect scale values (null values skipped)
        const scaleValues = [tool.scale1, tool.scale2, tool.scale3, tool.scale4, tool.scale5]
          .filter((v): v is number => v !== null);

        const weightedAvg = scaleValues.length > 0 ? calcWeightedAvg(scaleValues) : 0;

        const aiResult = await analyzeToolWithClaude(tool.productName, tool.productUrl, weightedAvg, {
          scale1: tool.scale1,
          scale2: tool.scale2,
          scale3: tool.scale3,
          scale4: tool.scale4,
          scale5: tool.scale5,
        });

        // EU AI Act dedicated analysis
        const euResult = await analyzeEuAiAct(
          tool.productName,
          tool.productUrl,
          aiResult.productDescription,
          aiResult.summary,
        );

        // Unique analysis ID
        let analysisId = generateAnalysisId();
        for (let attempt = 0; attempt < 10; attempt++) {
          const exists = await prisma.analysisResult.findFirst({ where: { analysisId } });
          if (!exists) break;
          analysisId = generateAnalysisId();
        }

        await prisma.analysisResult.upsert({
          where: { toolId: tool.id },
          create: {
            toolId: tool.id,
            analysisId,
            weightedAvg,
            riskLevel: aiResult.riskLevel,
            aiSummary: aiResult.summary,
            productDescription: aiResult.productDescription || null,
            mitigation1: aiResult.mitigations[0] || null,
            mitigation2: aiResult.mitigations[1] || null,
            mitigation3: aiResult.mitigations[2] || null,
            mitigation4: aiResult.mitigations[3] || null,
            euAiActClassification: euResult.classification,
            euAiActReasoning: euResult.reasoning,
            status: 'OFFEN',
          },
          update: {
            weightedAvg,
            riskLevel: aiResult.riskLevel,
            aiSummary: aiResult.summary,
            productDescription: aiResult.productDescription || null,
            mitigation1: aiResult.mitigations[0] || null,
            mitigation2: aiResult.mitigations[1] || null,
            mitigation3: aiResult.mitigations[2] || null,
            mitigation4: aiResult.mitigations[3] || null,
            euAiActClassification: euResult.classification,
            euAiActReasoning: euResult.reasoning,
          },
        });
      } catch (toolError) {
        console.error(`Analysis failed for tool "${tool.productName}":`, toolError);
        // Continue with next tool — save a fallback result so the tool shows up in results
        const fallbackId = generateAnalysisId();
        await prisma.analysisResult.upsert({
          where: { toolId: tool.id },
          create: {
            toolId: tool.id,
            analysisId: fallbackId,
            weightedAvg: 0,
            riskLevel: 'mittel',
            aiSummary: `Analyse für ${tool.productName} konnte nicht abgeschlossen werden. Bitte starten Sie die Analyse erneut.`,
            mitigation1: null,
            mitigation2: null,
            mitigation3: null,
            mitigation4: null,
            status: 'OFFEN',
          },
          update: {
            aiSummary: `Analyse für ${tool.productName} konnte nicht abgeschlossen werden. Bitte starten Sie die Analyse erneut.`,
          },
        });
      }

      if (i < tools.length - 1) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }

    progress.status = 'complete';
    progress.currentTool = progress.totalTools;
    progressMap.set(clientId, { ...progress });
  } catch (error) {
    console.error('Analysis error:', error);
    progress.status = 'error';
    progress.error = error instanceof Error ? error.message : 'Unbekannter Fehler';
    progressMap.set(clientId, { ...progress });
  }
}
