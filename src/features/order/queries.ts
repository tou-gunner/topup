import { prisma } from "@/shared/lib/prisma";

export async function fetchOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      game: true,
      product: true,
      paymentSlip: true,
    },
  });
}
