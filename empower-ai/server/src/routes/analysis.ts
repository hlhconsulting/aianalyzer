import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';
import { runAnalysis, getProgress } from '../services/analysisService';

const router = Router();
const prisma = new PrismaClient();

router.use(authMiddleware);
router.use(requireRole('RESPONSIBLE', 'ADMIN'));

// Start analysis
router.post('/start', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;
  if (!clientId) { res.status(400).json({ error: 'Kein Mandant zugewiesen' }); return; }

  const progress = getProgress(clientId);
  if (progress.status === 'running') {
    res.status(409).json({ error: 'Analyse läuft bereits' });
    return;
  }

  // Check all tools have all 5 scales filled
  const tools = await prisma.tool.findMany({ where: { clientId } });
  const incomplete = tools.filter(
    (t) => t.scale1 === null || t.scale2 === null || t.scale3 === null || t.scale4 === null || t.scale5 === null
  );
  if (incomplete.length > 0) {
    res.status(400).json({ error: `${incomplete.length} Tool(s) haben nicht alle Skalen ausgefüllt` });
    return;
  }

  runAnalysis(clientId).catch(console.error);
  res.json({ message: 'Analyse gestartet' });
});

// Get analysis progress
router.get('/status', (req: Request, res: Response): void => {
  const clientId = req.user!.clientId;
  if (!clientId) { res.status(400).json({ error: 'Kein Mandant' }); return; }
  res.json({ progress: getProgress(clientId) });
});

export default router;
