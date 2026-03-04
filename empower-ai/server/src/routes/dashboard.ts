import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';

const router = Router();
const prisma = new PrismaClient();

router.use(authMiddleware);
router.use(requireRole('RESPONSIBLE', 'ADMIN'));

// Get client info
router.get('/client', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;
  if (!clientId) { res.status(400).json({ error: 'Kein Mandant zugeordnet' }); return; }
  try {
    const client = await prisma.client.findUnique({ where: { id: clientId } });
    res.json({ client });
  } catch { res.status(500).json({ error: 'Serverfehler' }); }
});

// Get tools for current client
router.get('/tools', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;
  if (!clientId) { res.status(400).json({ error: 'Kein Mandant zugeordnet' }); return; }
  try {
    const tools = await prisma.tool.findMany({
      where: { clientId },
      include: { analysisResult: true, uploadedFiles: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ tools });
  } catch { res.status(500).json({ error: 'Serverfehler' }); }
});

// Add tool
router.post('/tools', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;
  if (!clientId) { res.status(400).json({ error: 'Kein Mandant zugeordnet' }); return; }
  const { productName, productUrl, version } = req.body;
  if (!productName) { res.status(400).json({ error: 'Produktname erforderlich' }); return; }
  try {
    const count = await prisma.tool.count({ where: { clientId } });
    const tool = await prisma.tool.create({
      data: { clientId, productName, productUrl: productUrl || '', version: version || '', sortOrder: count },
      include: { analysisResult: true },
    });
    res.status(201).json({ tool });
  } catch { res.status(500).json({ error: 'Serverfehler' }); }
});

// Delete tool
router.delete('/tools/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.tool.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch { res.status(500).json({ error: 'Serverfehler' }); }
});

// Bulk save (all tools with scales)
router.post('/tools/save', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;
  if (!clientId) { res.status(400).json({ error: 'Kein Mandant' }); return; }
  const { tools } = req.body as {
    tools: Array<{
      id: string; productName: string; productUrl: string; privacyUrl: string; version: string;
      scale1: number | null; scale2: number | null; scale3: number | null;
      scale4: number | null; scale5: number | null;
    }>;
  };
  try {
    for (const t of tools) {
      await prisma.tool.update({
        where: { id: t.id },
        data: {
          productName: t.productName,
          productUrl: t.productUrl,
          privacyUrl: t.privacyUrl,
          version: t.version,
          scale1: t.scale1,
          scale2: t.scale2,
          scale3: t.scale3,
          scale4: t.scale4,
          scale5: t.scale5,
        },
      });
    }
    res.json({ ok: true });
  } catch { res.status(500).json({ error: 'Serverfehler' }); }
});

// Update analysis result (riskLevel, status, mitigations, contactPerson)
router.put('/results/:id', async (req: Request, res: Response): Promise<void> => {
  const {
    riskLevel, status, mitigation1, mitigation2, mitigation3, mitigation4,
    mitigation1Status, mitigation2Status, mitigation3Status, mitigation4Status,
    contactPerson, productDescription, euAiActClassification, euAiActReasoning,
  } = req.body;
  try {
    const result = await prisma.analysisResult.update({
      where: { id: req.params.id },
      data: {
        ...(riskLevel !== undefined && { riskLevel }),
        ...(status !== undefined && { status }),
        ...(mitigation1 !== undefined && { mitigation1 }),
        ...(mitigation2 !== undefined && { mitigation2 }),
        ...(mitigation3 !== undefined && { mitigation3 }),
        ...(mitigation4 !== undefined && { mitigation4 }),
        ...(mitigation1Status !== undefined && { mitigation1Status }),
        ...(mitigation2Status !== undefined && { mitigation2Status }),
        ...(mitigation3Status !== undefined && { mitigation3Status }),
        ...(mitigation4Status !== undefined && { mitigation4Status }),
        ...(contactPerson !== undefined && { contactPerson }),
        ...(productDescription !== undefined && { productDescription }),
        ...(euAiActClassification !== undefined && { euAiActClassification }),
        ...(euAiActReasoning !== undefined && { euAiActReasoning }),
      },
    });
    res.json({ result });
  } catch { res.status(500).json({ error: 'Serverfehler' }); }
});

export default router;
