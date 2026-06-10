import type { Metadata } from "next";
import Link from "next/link";
import { fetchOrderStats } from "@/features/order/queries-admin";
import { formatPrice } from "@/shared/lib/utils";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboard() {
  const stats = await fetchOrderStats();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Dashboard</h2>

      {/* Today summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">ອໍເດີມື້ນີ້</p>
          <p className="mt-1 text-2xl font-bold">{stats.todayOrders}</p>
        </div>
        <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">ລາຍຮັບມື້ນີ້</p>
          <p className="mt-1 text-2xl font-bold">{formatPrice(stats.todayRevenue)}</p>
        </div>
      </div>

      {/* Status breakdown */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="ທັງໝົດ" value={stats.total} href="/admin/orders" />
        <StatCard
          label="ລໍຖ້າຊຳລະ"
          value={stats.pending}
          href="/admin/orders?status=PENDING_PAYMENT"
          color="yellow"
        />
        <StatCard
          label="ລໍຖ້າກວດສອບ"
          value={stats.uploaded}
          href="/admin/orders?status=PAYMENT_UPLOADED"
          color="blue"
        />
        <StatCard
          label="ອະນຸມັດແລ້ວ"
          value={stats.approved}
          href="/admin/orders?status=PAYMENT_APPROVED"
          color="emerald"
        />
        <StatCard
          label="ສຳເລັດ"
          value={stats.completed}
          href="/admin/orders?status=COMPLETED"
          color="green"
        />
        <StatCard
          label="ປະຕິເສດ"
          value={stats.rejected}
          href="/admin/orders?status=PAYMENT_REJECTED"
          color="red"
        />
        <StatCard
          label="ລົ້ມເຫລວ"
          value={stats.failed}
          href="/admin/orders?status=FAILED"
          color="red"
        />
      </div>

      {/* Quick action */}
      {stats.uploaded > 0 && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/20">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
            ມີ {stats.uploaded} ອໍເດີລໍຖ້າກວດສອບການຊຳລະ
          </p>
          <Link
            href="/admin/orders?status=PAYMENT_UPLOADED"
            className="mt-2 inline-block text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            ກວດສອບຕອນນີ້ &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
  color,
}: {
  label: string;
  value: number;
  href: string;
  color?: string;
}) {
  const colorClasses: Record<string, string> = {
    yellow: "text-yellow-600 dark:text-yellow-400",
    blue: "text-blue-600 dark:text-blue-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    green: "text-green-600 dark:text-green-400",
    red: "text-red-600 dark:text-red-400",
  };

  return (
    <Link
      href={href}
      className="rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
    >
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className={`mt-1 text-xl font-bold ${color ? colorClasses[color] ?? "" : ""}`}>
        {value}
      </p>
    </Link>
  );
}
