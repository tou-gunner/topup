"use client";

import { useActionState, useRef, useState } from "react";
import { uploadSlip, type UploadSlipState } from "@/features/payment/actions";
import Image from "next/image";

type Props = {
  orderId: string;
};

export function SlipUploadForm({ orderId }: Props) {
  const [state, action, isPending] = useActionState<UploadSlipState, FormData>(
    uploadSlip,
    {},
  );
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    } else {
      setPreview(null);
    }
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="orderId" value={orderId} />

      {/* File upload area */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-semibold">ສະລິບການຊຳລະ</label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="relative flex min-h-40 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 p-4 transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
        >
          {preview ? (
            <Image
              src={preview}
              alt="ຕົວຢ່າງສະລິບ"
              width={200}
              height={280}
              className="max-h-60 w-auto rounded-lg object-contain"
            />
          ) : (
            <>
              <svg className="h-8 w-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                ແຕະເພື່ອເລືອກຮູບ
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                JPEG, PNG, ຫຼື WebP (ສູງສຸດ 5MB)
              </span>
            </>
          )}
        </button>
        <input
          ref={inputRef}
          name="file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Bank reference (optional) */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="bankRef" className="text-sm font-semibold">
          ເລກອ້າງອີງທະນາຄານ <span className="font-normal text-zinc-400">(ບໍ່ຈຳເປັນ)</span>
        </label>
        <input
          id="bankRef"
          name="bankRef"
          type="text"
          placeholder="ເລກອ້າງອີງການໂອນ"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
        />
      </div>

      {/* Error */}
      {state.error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending || !preview}
        className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "ກຳລັງອັບໂຫລດ..." : "ສົ່ງສະລິບການຊຳລະ"}
      </button>
    </form>
  );
}
