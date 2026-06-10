"use server";

import { prisma } from "@/shared/lib/prisma";
import { uploadToS3, deleteFromS3, getKeyFromUrl } from "@/shared/lib/s3";
import { redirect } from "next/navigation";
import crypto from "node:crypto";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type UploadSlipState = {
  error?: string;
};

export async function uploadSlip(
  _prev: UploadSlipState,
  formData: FormData,
): Promise<UploadSlipState> {
  const orderId = formData.get("orderId") as string;
  const bankRef = (formData.get("bankRef") as string)?.trim() || null;
  const file = formData.get("file") as File | null;

  if (!orderId) {
    return { error: "ບໍ່ພົບອໍເດີ." };
  }

  // Validate file
  if (!file || file.size === 0) {
    return { error: "ກະລຸນາເລືອກຮູບສະລິບການຊຳລະ." };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { error: "ຂະໜາດໄຟລ໌ຕ້ອງບໍ່ເກີນ 5MB." };
  }
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { error: "ຮັບສະເພາະຮູບ JPEG, PNG ແລະ WebP ເທົ່ານັ້ນ." };
  }

  // Verify order exists and is awaiting payment
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { paymentSlip: true },
  });

  if (!order) {
    return { error: "ບໍ່ພົບອໍເດີ." };
  }

  if (order.status !== "PENDING_PAYMENT" && order.status !== "PAYMENT_REJECTED") {
    return { error: "ສະລິບການຊຳລະຖືກສົ່ງໄປແລ້ວສຳລັບອໍເດີນີ້." };
  }

  // Upload to S3
  const ext = file.type === "image/png" ? ".png" : file.type === "image/webp" ? ".webp" : ".jpg";
  const key = `slips/${crypto.randomUUID()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const imageUrl = await uploadToS3(buffer, key, file.type);

  // Delete old slip from S3 if re-uploading after rejection
  if (order.paymentSlip) {
    const oldKey = getKeyFromUrl(order.paymentSlip.imageUrl);
    if (oldKey) {
      await deleteFromS3(oldKey).catch(() => {}); // best-effort cleanup
    }
  }

  // Create or update payment slip + update order status in a transaction
  await prisma.$transaction([
    ...(order.paymentSlip
      ? [prisma.paymentSlip.delete({ where: { id: order.paymentSlip.id } })]
      : []),
    prisma.paymentSlip.create({
      data: {
        orderId: order.id,
        imageUrl,
        bankRef,
        status: "PENDING",
      },
    }),
    prisma.order.update({
      where: { id: order.id },
      data: { status: "PAYMENT_UPLOADED" },
    }),
  ]);

  redirect(`/order/${order.orderNumber}`);
}
