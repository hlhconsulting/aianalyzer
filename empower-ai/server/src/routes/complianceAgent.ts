import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';
import {
  getAllCategories,
  getCategoryById,
  getRiskById,
  runAiResearch,
} from '../services/complianceAgentService';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('RESPONSIBLE', 'ADMIN'));

// GET /api/compliance/categories
router.get('/categories', (_req: Request, res: Response): void => {
  res.json({ categories: getAllCategories() });
});

// GET /api/compliance/categories/:id
router.get('/categories/:id', (req: Request, res: Response): void => {
  const category = getCategoryById(req.params.id);
  if (!category) {
    res.status(404).json({ error: 'Kategorie nicht gefunden' });
    return;
  }
  res.json({ category });
});

// GET /api/compliance/categories/:categoryId/risks/:riskId
router.get('/categories/:categoryId/risks/:riskId', (req: Request, res: Response): void => {
  const risk = getRiskById(req.params.categoryId, req.params.riskId);
  if (!risk) {
    res.status(404).json({ error: 'Risiko nicht gefunden' });
    return;
  }
  res.json({ risk });
});

// POST /api/compliance/research
router.post('/research', async (req: Request, res: Response): Promise<void> => {
  const { topic, context } = req.body as { topic?: string; context?: string };
  if (!topic) {
    res.status(400).json({ error: 'Thema erforderlich' });
    return;
  }
  try {
    const result = await runAiResearch(topic, context || '');
    res.json({ result });
  } catch (err) {
    console.error('Compliance research error:', err);
    res.status(500).json({ error: 'KI-Recherche fehlgeschlagen' });
  }
});

export default router;
