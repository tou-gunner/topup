import { trackOrder } from "@/features/order/actions-track";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ຕິດຕາມອໍເດີ",
};

export default function TrackOrderPage() {
  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="text-center">
        <h1 className="text-xl font-bold">ຕິດຕາມອໍເດີ</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          ປ້ອນເລກອໍເດີເພື່ອກວດສອບສະຖານະ
        </p>
      </div>

      <form action={trackOrder} className="flex flex-col gap-3">
        <input
          name="orderNumber"
          type="text"
          required
          placeholder="ເຊັ່ນ TU-XXXXXX-XXXX"
          className="rounded-lg border border-zinc-200 bg-white px-3 py-3 text-center text-sm font-mono outline-none transition-colors placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:placeholder:text-zinc-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          ຕິດຕາມອໍເດີ
        </button>
      </form>
    </div>
  );
}
