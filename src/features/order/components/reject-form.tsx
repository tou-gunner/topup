"use client";

import { useActionState, useState } from "react";
import { rejectPayment, type AdminOrderActionState } from "@/features/order/actions-admin";

const initialState: AdminOrderActionState = {};

export function RejectForm({ orderId }: { orderId: string }) {
  const [state, formAction, pending] = useActionState(rejectPayment, initialState);
  const [open, setOpen] = useState(false);

  if (state.success) {
    return (
      <p className="text-sm text-red-600 dark:text-red-400">ປະຕິເສດແລ້ວ</p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/20"
      >
        ປະຕິເສດ
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="orderId" value={orderId} />
      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}
      <textarea
        name="reason"
        required
        rows={2}
        placeholder="ເຫດຜົນທີ່ປະຕິເສດ..."
        className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {pending ? "ກຳລັງປະຕິເສດ..." : "ຢືນຢັນປະຕິເສດ"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
        >
          ຍົກເລີກ
        </button>
      </div>
    </form>
  );
}
