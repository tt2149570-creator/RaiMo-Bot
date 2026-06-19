import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('LegendRaiMo2889', 10);
  const user = await prisma.user.upsert({
    where: { email: 'admin@zemenit.com' },
    update: {},
    create: {
      email: 'admin@zemenit.com',
      username: 'OwnerRaiMo',
      password: hashedPassword,
      role: 'ADMIN',
      wallet: {
        create: {
          zemenitCoin: 1000,
          zemenitOre: 50,
          coal: 100,
        }
      }
    },
  });
  console.log('Admin user created:', user);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
