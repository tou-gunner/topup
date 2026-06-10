"use server";

import { prisma } from "@/shared/lib/prisma";
import { generateOrderNumber } from "@/shared/lib/utils";
import { createOrderSchema } from "./schemas";
import { redirect } from "next/navigation";

export type CreateOrderState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function createOrder(
  _prev: CreateOrderState,
  formData: FormData,
): Promise<CreateOrderState> {
  const raw = {
    gameId: formData.get("gameId"),
    productId: formData.get("productId"),
    playerId: formData.get("playerId"),
    serverId: formData.get("serverId") || undefined,
  };

  const result = createOrderSchema.safeParse(raw);
  if (!result.success) {
    return {
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const { gameId, productId, playerId, serverId } = result.data;

  // Verify game and product exist and are active
  const product = await prisma.gameProduct.findFirst({
    where: { id: productId, gameId, status: "ACTIVE" },
  });

  if (!product) {
    return { error: "ແພັກເກດທີ່ເລືອກບໍ່ມີໃຫ້ບໍລິການແລ້ວ." };
  }

  const orderNumber = generateOrderNumber();

  await prisma.order.create({
    data: {
      orderNumber,
      gameId,
      productId,
      playerId,
      serverId: serverId || null,
      amount: product.price,
      status: "PENDING_PAYMENT",
    },
  });

  redirect(`/order/${orderNumber}`);
}
