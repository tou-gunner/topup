"use client";

import { useActionState } from "react";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  type ProductActionState,
} from "@/features/game/actions";
import type { GameProduct } from "@/features/game/types";
import { useState } from "react";

const initialState: ProductActionState = {};

export function ProductForm({
  gameId,
  product,
}: {
  gameId: string;
  product?: GameProduct;
}) {
  const action = product ? updateProduct : createProduct;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="gameId" value={gameId} />
      {product && <input type="hidden" name="productId" value={product.id} />}

      {state.error && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="ຊື່ແພັກເກດ"
          name="name"
          required
          defaultValue={product?.name}
          placeholder="e.g. 100 Diamonds"
          error={state.fieldErrors?.name}
        />
        <Field
          label="Denomination"
          name="denomination"
          required
          defaultValue={product?.denomination}
          placeholder="e.g. 100"
          error={state.fieldErrors?.denomination}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="ລາຄາ (LAK)"
          name="price"
          type="number"
          required
          step="0.01"
          min="0"
          defaultValue={product ? String(product.price / 100) : undefined}
          placeholder="e.g. 29000"
          error={state.fieldErrors?.price}
        />
        <Field
          label="Provider Product ID"
          name="providerProductId"
          required
          defaultValue={product?.providerProductId}
          placeholder="e.g. ff-100"
          error={state.fieldErrors?.providerProductId}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          ສະຖານະ
        </label>
        <select
          name="status"
          defaultValue={product?.status ?? "ACTIVE"}
          className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
        >
          <option value="ACTIVE">ເປີດ</option>
          <option value="INACTIVE">ປິດ</option>
        </select>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending
            ? "ກຳລັງບັນທຶກ..."
            : product
              ? "ບັນທຶກການແກ້ໄຂ"
              : "ສ້າງແພັກເກດ"}
        </button>
      </div>
    </form>
  );
}

export function DeleteProductButton({
  gameId,
  productId,
  productName,
}: {
  gameId: string;
  productId: string;
  productName: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/20"
      >
        ລົບແພັກເກດ
      </button>
    );
  }

  return (
    <form action={deleteProduct} className="flex items-center gap-3">
      <input type="hidden" name="gameId" value={gameId} />
      <input type="hidden" name="productId" value={productId} />
      <p className="text-sm text-red-600 dark:text-red-400">
        ຢືນຢັນລົບ &quot;{productName}&quot;?
      </p>
      <button
        type="submit"
        className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        ຢືນຢັນ
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-md border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
      >
        ຍົກເລີກ
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  placeholder,
  step,
  min,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  step?: string;
  min?: string;
  error?: string[];
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        step={step}
        min={min}
        className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      />
      {error?.map((e) => (
        <p key={e} className="mt-1 text-xs text-red-600 dark:text-red-400">
          {e}
        </p>
      ))}
    </div>
  );
}
