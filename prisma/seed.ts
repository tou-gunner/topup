import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const games = [
  {
    name: "Free Fire",
    slug: "free-fire",
    icon: "/games/freefire.png",
    banner: "/games/freefire-banner.png",
    provider: "codashop",
    products: [
      { name: "100 Diamonds", denomination: "100", price: 2900, providerProductId: "ff-100", sortOrder: 1 },
      { name: "310 Diamonds", denomination: "310", price: 8900, providerProductId: "ff-310", sortOrder: 2 },
      { name: "520 Diamonds", denomination: "520", price: 14900, providerProductId: "ff-520", sortOrder: 3 },
      { name: "1060 Diamonds", denomination: "1060", price: 29900, providerProductId: "ff-1060", sortOrder: 4 },
      { name: "2180 Diamonds", denomination: "2180", price: 59900, providerProductId: "ff-2180", sortOrder: 5 },
    ],
  },
  {
    name: "PUBG Mobile",
    slug: "pubg-mobile",
    icon: "/games/pubg.png",
    banner: "/games/pubg-banner.png",
    provider: "codashop",
    products: [
      { name: "60 UC", denomination: "60", price: 2900, providerProductId: "pubg-60", sortOrder: 1 },
      { name: "325 UC", denomination: "325", price: 14900, providerProductId: "pubg-325", sortOrder: 2 },
      { name: "660 UC", denomination: "660", price: 29900, providerProductId: "pubg-660", sortOrder: 3 },
      { name: "1800 UC", denomination: "1800", price: 74900, providerProductId: "pubg-1800", sortOrder: 4 },
      { name: "3850 UC", denomination: "3850", price: 149900, providerProductId: "pubg-3850", sortOrder: 5 },
    ],
  },
  {
    name: "Mobile Legends",
    slug: "mobile-legends",
    icon: "/games/mlbb.png",
    banner: "/games/mlbb-banner.png",
    provider: "codashop",
    products: [
      { name: "86 Diamonds", denomination: "86", price: 2900, providerProductId: "ml-86", sortOrder: 1 },
      { name: "172 Diamonds", denomination: "172", price: 5900, providerProductId: "ml-172", sortOrder: 2 },
      { name: "257 Diamonds", denomination: "257", price: 8900, providerProductId: "ml-257", sortOrder: 3 },
      { name: "706 Diamonds", denomination: "706", price: 23900, providerProductId: "ml-706", sortOrder: 4 },
      { name: "2195 Diamonds", denomination: "2195", price: 69900, providerProductId: "ml-2195", sortOrder: 5 },
    ],
  },
  {
    name: "Garena AOV",
    slug: "garena-aov",
    icon: "/games/aov.png",
    banner: "/games/aov-banner.png",
    provider: "codashop",
    products: [
      { name: "100 Vouchers", denomination: "100", price: 2900, providerProductId: "aov-100", sortOrder: 1 },
      { name: "300 Vouchers", denomination: "300", price: 8900, providerProductId: "aov-300", sortOrder: 2 },
      { name: "500 Vouchers", denomination: "500", price: 14900, providerProductId: "aov-500", sortOrder: 3 },
      { name: "1000 Vouchers", denomination: "1000", price: 29900, providerProductId: "aov-1000", sortOrder: 4 },
      { name: "2000 Vouchers", denomination: "2000", price: 59900, providerProductId: "aov-2000", sortOrder: 5 },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

  for (const game of games) {
    const { products, ...gameData } = game;
    const created = await prisma.game.upsert({
      where: { slug: gameData.slug },
      update: gameData,
      create: {
        ...gameData,
        products: {
          create: products,
        },
      },
    });
    console.log(`  Created game: ${created.name} (${products.length} products)`);
  }

  // Seed default admin user
  const adminEmail = "admin@topup.lntdev.com";
  const adminPassword = "admin1234";
  const passwordHash = await hash(adminPassword, 12);

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });
  console.log(`  Admin user: ${admin.email} (password: ${adminPassword})`);

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
