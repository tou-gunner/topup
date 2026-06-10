"use client";

import { useActionState, useState } from "react";
import { createOrder, type CreateOrderState } from "@/features/order/actions";
import { formatPrice } from "@/shared/lib/utils";
import type { Game, GameProduct } from "@/generated/prisma/client";

type Props = {
  game: Game;
  products: GameProduct[];
};

export function OrderForm({ game, products }: Props) {
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [state, action, isPending] = useActionState<CreateOrderState, FormData>(
    createOrder,
    {},
  );

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="gameId" value={game.id} />
      <input type="hidden" name="productId" value={selectedProductId} />

      {/* Package selection */}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold">
          ເລືອກແພັກເກດ
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {products.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setSelectedProductId(product.id)}
              className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-all ${
                selectedProductId === product.id
                  ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 dark:bg-blue-950/30"
                  : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
              }`}
            >
              <span className="text-sm font-medium">{product.name}</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {formatPrice(product.price)}
              </span>
            </button>
          ))}
        </div>
        {state.fieldErrors?.productId && (
          <p className="text-xs text-red-500">{state.fieldErrors.productId[0]}</p>
        )}
      </fieldset>

      {/* Player ID */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="playerId" className="text-sm font-semibold">
          Player ID
        </label>
        <input
          id="playerId"
          name="playerId"
          type="text"
          required
          placeholder="ປ້ອນ Player ID ຂອງທ່ານ"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
        />
        {state.fieldErrors?.playerId && (
          <p className="text-xs text-red-500">{state.fieldErrors.playerId[0]}</p>
        )}
      </div>

      {/* Server ID (optional, some games need it) */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="serverId" className="text-sm font-semibold">
          Server ID <span className="font-normal text-zinc-400">(ບໍ່ຈຳເປັນ)</span>
        </label>
        <input
          id="serverId"
          name="serverId"
          type="text"
          placeholder="ປ້ອນ Server ID ຖ້າຕ້ອງການ"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
        />
      </div>

      {/* Error message */}
      {state.error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {state.error}
        </div>
      )}

      {/* Summary & Submit */}
      {selectedProduct && (
        <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-500 dark:text-zinc-400">ລວມ</span>
            <span className="text-lg font-bold">
              {formatPrice(selectedProduct.price)}
            </span>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isPending || !selectedProductId}
        className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "ກຳລັງສ້າງອໍເດີ..." : "ສັ່ງເຕີມເງິນ"}
      </button>
    </form>
  );
}
