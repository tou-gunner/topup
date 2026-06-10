"use client";

import { useActionState } from "react";
import { approvePayment, type AdminOrderActionState } from "@/features/order/actions-admin";

const initialState: AdminOrderActionState = {};

export function ApproveButton({ orderId }: { orderId: string }) {
  const [state, formAction, pending] = useActionState(approvePayment, initialState);

  return (
    <form action={formAction}>
      <input type="hidden" name="orderId" value={orderId} />
      {state.error && (
        <p className="mb-2 text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}
      {state.success && (
        <p className="mb-2 text-sm text-green-600 dark:text-green-400">ອະນຸມັດແລ້ວ</p>
      )}
      <button
        type="submit"
        disabled={pending || state.success}
        className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
      >
        {pending ? "ກຳລັງອະນຸມັດ..." : "ອະນຸມັດການຊຳລະ"}
      </button>
    </form>
  );
}
