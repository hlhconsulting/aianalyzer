import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth';
import { requireRole } from '../middleware/roleCheck';

const router = Router();
const prisma = new PrismaClient();

router.use(authMiddleware);
router.use(requireRole('ADMIN'));

// List all clients
router.get('/clients', async (_req: Request, res: Response): Promise<void> => {
  try {
    const clients = await prisma.client.findMany({
      include: {
        users: { where: { role: 'RESPONSIBLE' }, select: { username: true } },
        tools: { select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ clients });
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

// Create client + responsible user
router.post('/clients', async (req: Request, res: Response): Promise<void> => {
  const { clientName, responsibleUsername } = req.body;
  if (!clientName || !responsibleUsername) {
    res.status(400).json({ error: 'Mandantenname und Benutzername erforderlich' });
    return;
  }
  try {
    const existing = await prisma.user.findUnique({ where: { username: responsibleUsername } });
    if (existing) {
      res.status(409).json({ error: 'Benutzername bereits vergeben' });
      return;
    }
    const password = crypto.randomBytes(6).toString('hex');
    const passwordHash = await bcrypt.hash(password, 10);

    const client = await prisma.client.create({ data: { name: clientName } });
    const responsible = await prisma.user.create({
      data: { username: responsibleUsername, passwordHash, role: 'RESPONSIBLE', clientId: client.id },
    });

    res.status(201).json({
      client,
      credentials: { username: responsibleUsername, password },
      responsible: { id: responsible.id, username: responsible.username },
    });
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

// Finalize client
router.put('/clients/:id/finalize', async (req: Request, res: Response): Promise<void> => {
  try {
    const client = await prisma.client.update({
      where: { id: req.params.id },
      data: { status: 'FINALIZED' },
    });
    res.json({ client });
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

// Get tools for a client (admin view)
router.get('/clients/:id/tools', async (req: Request, res: Response): Promise<void> => {
  try {
    const tools = await prisma.tool.findMany({
      where: { clientId: req.params.id },
      include: { analysisResult: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ tools });
  } catch {
    res.status(500).json({ error: 'Serverfehler' });
  }
});

export default router;
