"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/shared/lib/prisma";
import { getSession } from "@/shared/lib/session";
import { z } from "zod";

const approveSchema = z.object({
  orderId: z.string().uuid(),
});

const rejectSchema = z.object({
  orderId: z.string().uuid(),
  reason: z.string().min(1, "ກະລຸນາລະບຸເຫດຜົນ"),
});

export type AdminOrderActionState = {
  error?: string;
  success?: boolean;
};

export async function approvePayment(
  _prev: AdminOrderActionState,
  formData: FormData,
): Promise<AdminOrderActionState> {
  const session = await getSession();
  if (!session) return { error: "ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ" };

  const parsed = approveSchema.safeParse({ orderId: formData.get("orderId") });
  if (!parsed.success) return { error: "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ" };

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { paymentSlip: true },
  });

  if (!order) return { error: "ບໍ່ພົບອໍເດີ" };
  if (order.status !== "PAYMENT_UPLOADED") {
    return { error: "ບໍ່ສາມາດອະນຸມັດອໍເດີໃນສະຖານະນີ້ໄດ້" };
  }

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: { status: "PAYMENT_APPROVED" },
    }),
    ...(order.paymentSlip
      ? [
          prisma.paymentSlip.update({
            where: { id: order.paymentSlip.id },
            data: { status: "APPROVED", reviewedAt: new Date() },
          }),
        ]
      : []),
  ]);

  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/dashboard");

  return { success: true };
}

export async function rejectPayment(
  _prev: AdminOrderActionState,
  formData: FormData,
): Promise<AdminOrderActionState> {
  const session = await getSession();
  if (!session) return { error: "ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ" };

  const parsed = rejectSchema.safeParse({
    orderId: formData.get("orderId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { paymentSlip: true },
  });

  if (!order) return { error: "ບໍ່ພົບອໍເດີ" };
  if (order.status !== "PAYMENT_UPLOADED") {
    return { error: "ບໍ່ສາມາດປະຕິເສດອໍເດີໃນສະຖານະນີ້ໄດ້" };
  }

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: {
        status: "PAYMENT_REJECTED",
        rejectReason: parsed.data.reason,
      },
    }),
    ...(order.paymentSlip
      ? [
          prisma.paymentSlip.update({
            where: { id: order.paymentSlip.id },
            data: { status: "REJECTED", reviewedAt: new Date() },
          }),
        ]
      : []),
  ]);

  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin/dashboard");

  return { success: true };
}
