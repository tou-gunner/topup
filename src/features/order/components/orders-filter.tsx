"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ORDER_STATUS_LABELS } from "@/shared/lib/constants";

const STATUSES = [
  "PENDING_PAYMENT",
  "PAYMENT_UPLOADED",
  "PAYMENT_APPROVED",
  "PAYMENT_REJECTED",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
];

export function OrdersFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentStatus = searchParams.get("status") ?? "";
  const currentSort = searchParams.get("sort") ?? "newest";

  function updateParams(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/admin/orders?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={currentStatus}
        onChange={(e) => updateParams("status", e.target.value)}
        className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      >
        <option value="">ທຸກສະຖານະ</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s] ?? s}
          </option>
        ))}
      </select>

      <select
        value={currentSort}
        onChange={(e) => updateParams("sort", e.target.value)}
        className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      >
        <option value="newest">ໃໝ່ສຸດກ່ອນ</option>
        <option value="oldest">ເກົ່າສຸດກ່ອນ</option>
      </select>
    </div>
  );
}
