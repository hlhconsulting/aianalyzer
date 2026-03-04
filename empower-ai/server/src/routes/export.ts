import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';
import { generateExport } from '../services/exportService';

const router = Router();

router.use(authMiddleware);
router.use(requireRole('RESPONSIBLE', 'ADMIN'));

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;
  if (!clientId) {
    res.status(400).json({ error: 'Kein Mandant zugewiesen' });
    return;
  }

  const format = (req.query.format as string) === 'csv' ? 'csv' : 'xlsx';

  try {
    const buffer = await generateExport(clientId, format);

    const filename = `empower-ai-risikoanalyse.${format}`;
    const contentType =
      format === 'csv'
        ? 'text/csv; charset=utf-8'
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Export fehlgeschlagen' });
  }
});

export default router;
