import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';

const router = Router();
const prisma = new PrismaClient();

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'image/png',
      'image/jpeg',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Dateityp nicht erlaubt'));
    }
  },
});

router.use(authMiddleware);
router.use(requireRole('RESPONSIBLE', 'ADMIN'));

// Helper: verify tool belongs to user's client
async function verifyToolAccess(toolId: string, clientId: string | undefined): Promise<boolean> {
  if (!clientId) return false;
  const tool = await prisma.tool.findFirst({ where: { id: toolId, clientId } });
  return tool !== null;
}

// Upload files for a tool
router.post('/upload/:toolId', upload.array('files', 5), async (req: Request, res: Response): Promise<void> => {
  const { toolId } = req.params;
  const clientId = req.user!.clientId;

  const hasAccess = await verifyToolAccess(toolId, clientId);
  if (!hasAccess) {
    // Clean up uploaded files on unauthorized access
    if (req.files) {
      for (const f of req.files as Express.Multer.File[]) {
        fs.unlink(f.path, () => {});
      }
    }
    res.status(403).json({ error: 'Kein Zugriff' });
    return;
  }

  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ error: 'Keine Dateien hochgeladen' });
      return;
    }

    // Check existing file count
    const existingCount = await prisma.uploadedFile.count({ where: { toolId } });
    if (existingCount + files.length > 5) {
      for (const f of files) fs.unlink(f.path, () => {});
      res.status(400).json({ error: `Maximal 5 Dateien pro Tool erlaubt (aktuell: ${existingCount})` });
      return;
    }

    const created = await Promise.all(
      files.map((f) =>
        prisma.uploadedFile.create({
          data: {
            toolId,
            originalName: f.originalname,
            storedName: f.filename,
            mimeType: f.mimetype,
            size: f.size,
          },
        })
      )
    );

    res.status(201).json({ files: created });
  } catch {
    res.status(500).json({ error: 'Serverfehler beim Upload' });
  }
});

// List files for a tool
router.get('/tool/:toolId', async (req: Request, res: Response): Promise<void> => {
  const { toolId } = req.params;
  const clientId = req.user!.clientId;

  const hasAccess = await verifyToolAccess(toolId, clientId);
  if (!hasAccess) {
    res.status(403).json({ error: 'Kein Zugriff' });
    return;
  }

  try {
    const files = await prisma.uploadedFile.findMany({
      where: { toolId },
      orderBy: { uploadedAt: 'asc' },
    });
    res.json({ files });
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

// Download a file (auth-gated, not publicly accessible)
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;

  try {
    const file = await prisma.uploadedFile.findUnique({
      where: { id: req.params.id },
      include: { tool: true },
    });

    if (!file) {
      res.status(404).json({ error: 'Datei nicht gefunden' });
      return;
    }

    if (file.tool.clientId !== clientId) {
      res.status(403).json({ error: 'Kein Zugriff' });
      return;
    }

    const filePath = path.join(UPLOAD_DIR, file.storedName);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Datei nicht mehr vorhanden' });
      return;
    }

    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);
    res.setHeader('Content-Type', file.mimeType);
    res.sendFile(filePath);
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

// Delete a file
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const clientId = req.user!.clientId;

  try {
    const file = await prisma.uploadedFile.findUnique({
      where: { id: req.params.id },
      include: { tool: true },
    });

    if (!file) {
      res.status(404).json({ error: 'Datei nicht gefunden' });
      return;
    }

    if (file.tool.clientId !== clientId) {
      res.status(403).json({ error: 'Kein Zugriff' });
      return;
    }

    await prisma.uploadedFile.delete({ where: { id: req.params.id } });

    const filePath = path.join(UPLOAD_DIR, file.storedName);
    fs.unlink(filePath, () => {});

    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

export default router;
