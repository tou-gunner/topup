import { notFound } from "next/navigation";
import { fetchOrderByNumber } from "@/features/order/queries";
import { OrderStatusBadge } from "@/features/order/components/order-status-badge";
import { formatPrice } from "@/shared/lib/utils";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

type Props = { params: Promise<{ orderNumber: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `ອໍເດີ ${orderNumber}` };
}

export default async function OrderPage({ params }: Props) {
  const { orderNumber } = await params;
  const order = await fetchOrderByNumber(orderNumber);

  if (!order) notFound();

  return (
    <div className="flex flex-col gap-5 py-4">
      <div className="text-center">
        <h1 className="text-xl font-bold">ຢືນຢັນອໍເດີ</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          ອໍເດີ #{order.orderNumber}
        </p>
      </div>

      {/* Status */}
      <div className="flex justify-center">
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Order details */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">ເກມ</span>
            <span className="text-sm font-medium">{order.game.name}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">ແພັກເກດ</span>
            <span className="text-sm font-medium">{order.product.name}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Player ID</span>
            <span className="text-sm font-mono font-medium">{order.playerId}</span>
          </div>
          {order.serverId && (
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">Server ID</span>
              <span className="text-sm font-mono font-medium">{order.serverId}</span>
            </div>
          )}
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">ຈຳນວນ</span>
            <span className="text-sm font-bold">{formatPrice(order.amount)}</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">ວັນທີ</span>
            <span className="text-sm">
              {order.createdAt.toLocaleDateString("lo-LA", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Rejection reason */}
      {order.status === "PAYMENT_REJECTED" && order.rejectReason && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          <span className="font-medium">ຖືກປະຕິເສດ:</span> {order.rejectReason}
        </div>
      )}

      {/* Payment CTA */}
      {order.status === "PENDING_PAYMENT" && (
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-yellow-300 bg-yellow-50 p-4 text-center dark:border-yellow-800 dark:bg-yellow-950/20">
          <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
            ກະລຸນາຊຳລະເງິນ
          </p>
          <p className="text-xs text-yellow-600 dark:text-yellow-500">
            ສະແກນ QR Code, ໂອນເງິນ ແລະ ອັບໂຫລດສະລິບການຊຳລະ
          </p>
          <Link
            href={`/order/${order.orderNumber}/pay`}
            className="mt-1 inline-block rounded-lg bg-yellow-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-yellow-600"
          >
            ອັບໂຫລດສະລິບ
          </Link>
        </div>
      )}

      {/* Payment uploaded */}
      {order.status === "PAYMENT_UPLOADED" && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/20">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
            ໄດ້ຮັບສະລິບການຊຳລະແລ້ວ
          </p>
          {order.paymentSlip && (
            <div className="relative h-40 w-32 overflow-hidden rounded-lg border border-blue-200 dark:border-blue-800">
              <Image
                src={order.paymentSlip.imageUrl}
                alt="ສະລິບການຊຳລະ"
                fill
                className="object-cover"
                sizes="128px"
              />
            </div>
          )}
          <p className="text-xs text-blue-600 dark:text-blue-500">
            ກຳລັງກວດສອບການຊຳລະ ປົກກະຕິຈະໃຊ້ເວລາບໍ່ດົນ
          </p>
        </div>
      )}

      {/* Completed */}
      {order.status === "COMPLETED" && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center dark:border-green-800 dark:bg-green-950/20">
          <p className="text-sm font-medium text-green-700 dark:text-green-400">
            ເຕີມເງິນສຳເລັດແລ້ວ!
          </p>
          <p className="mt-1 text-xs text-green-600 dark:text-green-500">
            ເງິນໃນເກມຂອງທ່ານໄດ້ຖືກສົ່ງໃຫ້ແລ້ວ
          </p>
        </div>
      )}

      <Link
        href="/"
        className="text-center text-sm text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
      >
        &larr; ກັບໄປໜ້າຫຼັກ
      </Link>
    </div>
  );
}
