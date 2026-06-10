import type { Metadata } from "next";
import Link from "next/link";
import { fetchOrders } from "@/features/order/queries-admin";
import { OrderStatusBadge } from "@/features/order/components/order-status-badge";
import { OrdersFilter } from "@/features/order/components/orders-filter";
import { formatPrice } from "@/shared/lib/utils";

export const metadata: Metadata = {
  title: "ຈັດການອໍເດີ",
};

type Props = {
  searchParams: Promise<{
    status?: string;
    page?: string;
    sort?: string;
  }>;
};

export default async function AdminOrdersPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const sort = params.sort === "oldest" ? "oldest" as const : "newest" as const;

  const { orders, totalPages, currentPage, totalCount } = await fetchOrders({
    status: params.status,
    page,
    sort,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">ອໍເດີ ({totalCount})</h2>
      </div>

      <OrdersFilter />

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">ເລກອໍເດີ</th>
              <th className="px-4 py-3 font-medium">ເກມ</th>
              <th className="px-4 py-3 font-medium">Player ID</th>
              <th className="px-4 py-3 font-medium text-right">ຈຳນວນ</th>
              <th className="px-4 py-3 font-medium">ສະຖານະ</th>
              <th className="px-4 py-3 font-medium">ວັນທີ</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-400"
                >
                  ບໍ່ພົບອໍເດີ
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  className="bg-white hover:bg-zinc-50 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                >
                  <td className="px-4 py-3 font-mono text-xs">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">{order.game.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{order.playerId}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatPrice(order.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {order.createdAt.toLocaleDateString("lo-LA", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                    >
                      ເບິ່ງ
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {currentPage > 1 && (
            <PaginationLink page={currentPage - 1} params={params} label="&larr; ກ່ອນໜ້າ" />
          )}
          <span className="px-3 py-1.5 text-sm text-zinc-500">
            ໜ້າ {currentPage} / {totalPages}
          </span>
          {currentPage < totalPages && (
            <PaginationLink page={currentPage + 1} params={params} label="ຕໍ່ໄປ &rarr;" />
          )}
        </div>
      )}
    </div>
  );
}

function PaginationLink({
  page,
  params,
  label,
}: {
  page: number;
  params: Record<string, string | undefined>;
  label: string;
}) {
  const searchParams = new URLSearchParams();
  if (params.status) searchParams.set("status", params.status);
  if (params.sort) searchParams.set("sort", params.sort);
  searchParams.set("page", String(page));

  return (
    <Link
      href={`/admin/orders?${searchParams.toString()}`}
      className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      dangerouslySetInnerHTML={{ __html: label }}
    />
  );
}
