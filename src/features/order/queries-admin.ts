import { prisma } from "@/shared/lib/prisma";
import type { OrderStatus } from "./types";

export async function fetchOrderStats() {
  const [total, pending, uploaded, approved, completed, rejected, failed] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING_PAYMENT" } }),
      prisma.order.count({ where: { status: "PAYMENT_UPLOADED" } }),
      prisma.order.count({ where: { status: "PAYMENT_APPROVED" } }),
      prisma.order.count({ where: { status: "COMPLETED" } }),
      prisma.order.count({ where: { status: "PAYMENT_REJECTED" } }),
      prisma.order.count({ where: { status: "FAILED" } }),
    ]);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [todayOrders, todayRevenue] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.order.aggregate({
      where: { status: "COMPLETED", createdAt: { gte: todayStart } },
      _sum: { amount: true },
    }),
  ]);

  return {
    total,
    pending,
    uploaded,
    approved,
    completed,
    rejected,
    failed,
    todayOrders,
    todayRevenue: todayRevenue._sum.amount ?? 0,
  };
}

const PAGE_SIZE = 20;

export async function fetchOrders(options: {
  status?: string;
  page?: number;
  sort?: "newest" | "oldest";
}) {
  const { status, page = 1, sort = "newest" } = options;

  const where = status ? { status } : {};
  const orderBy = { createdAt: sort === "newest" ? "desc" as const : "asc" as const };

  const [orders, count] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        game: { select: { name: true, slug: true } },
        product: { select: { name: true } },
        paymentSlip: { select: { id: true, status: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    totalPages: Math.ceil(count / PAGE_SIZE),
    currentPage: page,
    totalCount: count,
  };
}

export async function fetchOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      game: true,
      product: true,
      paymentSlip: true,
      topUpLogs: { orderBy: { processedAt: "desc" } },
    },
  });
}
