import { prisma } from "@/shared/lib/prisma";

export async function fetchAllGames() {
  return prisma.game.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true, orders: true } },
    },
  });
}

export async function fetchGameById(id: string) {
  return prisma.game.findUnique({
    where: { id },
  });
}

export async function fetchGameWithProducts(id: string) {
  return prisma.game.findUnique({
    where: { id },
    include: {
      products: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function fetchProductById(id: string) {
  return prisma.gameProduct.findUnique({
    where: { id },
    include: { game: { select: { id: true, name: true } } },
  });
}
