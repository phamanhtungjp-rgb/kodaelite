const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();
async function reset() {
  const hash = await bcrypt.hash('123456', 10);
  await prisma.user.updateMany({
    where: { email: 'test@kodabot.com' },
    data: { password: hash }
  });
  console.log("Password reset for test@kodabot.com to 123456");
}
reset().finally(() => prisma.$disconnect());
