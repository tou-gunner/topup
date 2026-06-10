import { prisma } from "@/shared/lib/prisma";

export async function fetchGames() {
  return prisma.game.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
  });
}

export async function fetchGameBySlug(slug: string) {
  return prisma.game.findUnique({
    where: { slug },
    include: {
      products: {
        where: { status: "ACTIVE" },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}
