import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean up
  await prisma.analysisResult.deleteMany();
  await prisma.tool.deleteMany();
  await prisma.user.deleteMany();
  await prisma.client.deleteMany();

  // Admin
  const adminHash = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: { username: 'admin', passwordHash: adminHash, role: 'ADMIN' },
  });

  // Demo client
  const client = await prisma.client.create({
    data: { name: 'Demo GmbH', status: 'SETUP' },
  });

  // Responsible user
  const demoHash = await bcrypt.hash('demo123', 10);
  await prisma.user.create({
    data: {
      username: 'demo',
      passwordHash: demoHash,
      role: 'RESPONSIBLE',
      clientId: client.id,
    },
  });

  // 4 sample tools with scale values pre-filled
  const tools = [
    { productName: 'ChatGPT', productUrl: 'https://chat.openai.com', version: 'GPT-4o', scale1: 4, scale2: 3, scale3: 5, scale4: 4, scale5: 3 },
    { productName: 'GitHub Copilot', productUrl: 'https://github.com/features/copilot', version: '1.x', scale1: 3, scale2: 4, scale3: 3, scale4: 2, scale5: 4 },
    { productName: 'Midjourney', productUrl: 'https://www.midjourney.com', version: 'v6', scale1: 2, scale2: 2, scale3: 3, scale4: 3, scale5: 2 },
    { productName: 'Grammarly', productUrl: 'https://www.grammarly.com', version: '3.x', scale1: 1, scale2: 2, scale3: 1, scale4: 2, scale5: 1 },
  ];

  for (let i = 0; i < tools.length; i++) {
    await prisma.tool.create({
      data: { clientId: client.id, sortOrder: i, ...tools[i] },
    });
  }

  console.log('Seed complete!');
  console.log('  Admin:       admin / admin123');
  console.log('  Responsible: demo  / demo123');
  console.log('  Client:     ', client.name);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
