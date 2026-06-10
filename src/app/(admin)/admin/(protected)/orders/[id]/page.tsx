import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { fetchOrderById } from "@/features/order/queries-admin";
import { OrderStatusBadge } from "@/features/order/components/order-status-badge";
import { ApproveButton } from "@/features/order/components/approve-button";
import { RejectForm } from "@/features/order/components/reject-form";
import { formatPrice } from "@/shared/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const order = await fetchOrderById(id);
  return { title: order ? `ອໍເດີ ${order.orderNumber}` : "ບໍ່ພົບອໍເດີ" };
}

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const order = await fetchOrderById(id);
  if (!order) notFound();

  const canReview = order.status === "PAYMENT_UPLOADED";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/orders"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
        >
          &larr; ກັບ
        </Link>
        <h2 className="text-xl font-semibold">ອໍເດີ {order.orderNumber}</h2>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Order Info */}
        <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <h3 className="font-medium">ຂໍ້ມູນອໍເດີ</h3>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            <InfoRow label="ເລກອໍເດີ" value={order.orderNumber} mono />
            <InfoRow label="ເກມ" value={order.game.name} />
            <InfoRow label="ແພັກເກດ" value={order.product.name} />
            <InfoRow label="Player ID" value={order.playerId} mono />
            {order.serverId && (
              <InfoRow label="Server ID" value={order.serverId} mono />
            )}
            {order.playerName && (
              <InfoRow label="ຊື່ຜູ້ຫຼິ້ນ" value={order.playerName} />
            )}
            <InfoRow label="ຈຳນວນ" value={formatPrice(order.amount)} bold />
            <InfoRow
              label="ວັນທີສ້າງ"
              value={order.createdAt.toLocaleDateString("lo-LA", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            />
          </div>
        </div>

        {/* Payment Slip */}
        <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
            <h3 className="font-medium">ສະລິບການຊຳລະ</h3>
          </div>
          <div className="p-4">
            {order.paymentSlip ? (
              <div className="space-y-4">
                <div className="relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                  <Image
                    src={order.paymentSlip.imageUrl}
                    alt="ສະລິບການຊຳລະ"
                    fill
                    className="object-contain"
                    sizes="320px"
                  />
                </div>
                {order.paymentSlip.bankRef && (
                  <p className="text-center text-sm text-zinc-500">
                    Ref: <span className="font-mono">{order.paymentSlip.bankRef}</span>
                  </p>
                )}
                <p className="text-center text-xs text-zinc-400">
                  ສົ່ງເມື່ອ:{" "}
                  {order.paymentSlip.submittedAt.toLocaleDateString("lo-LA", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                ຍັງບໍ່ໄດ້ສົ່ງສະລິບ
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Reject reason */}
      {order.status === "PAYMENT_REJECTED" && order.rejectReason && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/20">
          <p className="text-sm font-medium text-red-700 dark:text-red-300">
            ເຫດຜົນທີ່ປະຕິເສດ:
          </p>
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {order.rejectReason}
          </p>
        </div>
      )}

      {/* Admin actions */}
      {canReview && (
        <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h3 className="mb-3 font-medium">ดຳເນີນການ</h3>
          <div className="flex flex-wrap items-start gap-4">
            <ApproveButton orderId={order.id} />
            <RejectForm orderId={order.id} />
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({
  label,
  value,
  mono,
  bold,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="text-sm text-zinc-500 dark:text-zinc-400">{label}</span>
      <span
        className={`text-sm ${mono ? "font-mono" : ""} ${bold ? "font-bold" : "font-medium"}`}
      >
        {value}
      </span>
    </div>
  );
}
