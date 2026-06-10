import { notFound, redirect } from "next/navigation";
import { fetchOrderByNumber } from "@/features/order/queries";
import { SlipUploadForm } from "@/features/payment/components/slip-upload-form";
import { formatPrice } from "@/shared/lib/utils";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

type Props = { params: Promise<{ orderNumber: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `ຊຳລະເງິນ — ອໍເດີ ${orderNumber}` };
}

export default async function PaymentPage({ params }: Props) {
  const { orderNumber } = await params;
  const order = await fetchOrderByNumber(orderNumber);

  if (!order) notFound();

  // Only allow payment for pending or rejected orders
  if (order.status !== "PENDING_PAYMENT" && order.status !== "PAYMENT_REJECTED") {
    redirect(`/order/${order.orderNumber}`);
  }

  return (
    <div className="flex flex-col gap-5 py-4">
      <div className="text-center">
        <h1 className="text-xl font-bold">ຊຳລະເງິນ</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          ອໍເດີ #{order.orderNumber}
        </p>
      </div>

      {/* Rejection notice for re-upload */}
      {order.status === "PAYMENT_REJECTED" && order.rejectReason && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <span className="font-medium">ການຊຳລະກ່ອນໜ້ານີ້ຖືກປະຕິເສດ:</span>{" "}
          {order.rejectReason}
        </div>
      )}

      {/* Order summary */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium">{order.game.name}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {order.product.name}
            </p>
          </div>
          <span className="text-lg font-bold">{formatPrice(order.amount)}</span>
        </div>
      </div>

      {/* QR Code section */}
      <div className="flex flex-col items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm font-semibold">ສະແກນ QR Code ເພື່ອຊຳລະ</p>
        <div className="relative h-52 w-52 overflow-hidden rounded-lg bg-white p-2">
          {/* Replace /qr-payment.svg with your actual bank QR code image */}
          <Image
            src="/qr-payment.svg"
            alt="QR Code ສຳລັບຊຳລະເງິນ"
            fill
            className="object-contain p-2"
            sizes="208px"
          />
        </div>
        <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
          ໂອນເງິນຈຳນວນ <span className="font-semibold">{formatPrice(order.amount)}</span> ແລ້ວ
          ອັບໂຫລດສະລິບດ້ານລຸ່ມ
        </p>
      </div>

      {/* Upload form */}
      <SlipUploadForm orderId={order.id} />

      <Link
        href={`/order/${order.orderNumber}`}
        className="text-center text-sm text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
      >
        &larr; ກັບໄປໜ້າອໍເດີ
      </Link>
    </div>
  );
}
