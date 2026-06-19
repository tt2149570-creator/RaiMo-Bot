const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminUsername = "OwnerRaiMo";
  const adminPassword = "LegendRaiMo2889";
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      password: hashedPassword,
      role: "ADMIN",
    },
    create: {
      username: adminUsername,
      email: "admin@zemenit.com",
      password: hashedPassword,
      role: "ADMIN",
      wallet: {
        create: {
          zemenitCoin: 1000000,
          zemenitOre: 1000,
          coal: 1000,
        },
      },
    },
  });

  console.log({ admin });

  await prisma.globalConfig.upsert({
    where: { id: "global" },
    update: {},
    create: {
      coinToMmkRate: 1000,
      miningCooldownSec: 60,
      dailyRewardCooldownSec: 86400,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
