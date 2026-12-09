import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const hashedPassword =
    await bcrypt.hash(
      "Ayydi@21",
      10
    );

  await prisma.user.update({
    where: {
      email:
        "ayyappan.tamizharasi@gmail.com",
    },
    data: {
      passwordHash:
        hashedPassword,
    },
  });

  console.log(
    "Password updated"
  );
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });