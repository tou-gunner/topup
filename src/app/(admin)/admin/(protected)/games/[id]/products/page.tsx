import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchGameWithProducts } from "@/features/game/queries-admin";
import { formatPrice } from "@/shared/lib/utils";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const game = await fetchGameWithProducts(id);
  return { title: game ? `ແພັກເກດ — ${game.name}` : "ບໍ່ພົບເກມ" };
}

export default async function AdminProductsPage({ params }: Props) {
  const { id } = await params;
  const game = await fetchGameWithProducts(id);
  if (!game) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/games"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
        >
          &larr; ເກມ
        </Link>
        <h2 className="text-xl font-semibold">{game.name} — ແພັກເກດ</h2>
      </div>

      <div className="flex justify-end">
        <Link
          href={`/admin/games/${game.id}/products/new`}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + ເພີ່ມແພັກເກດ
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">ຊື່</th>
              <th className="px-4 py-3 font-medium">Denomination</th>
              <th className="px-4 py-3 font-medium text-right">ລາຄາ</th>
              <th className="px-4 py-3 font-medium">Provider ID</th>
              <th className="px-4 py-3 font-medium">ສະຖານະ</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {game.products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  ຍັງບໍ່ມີແພັກເກດ
                </td>
              </tr>
            ) : (
              game.products.map((product, i) => (
                <tr
                  key={product.id}
                  className="bg-white hover:bg-zinc-50 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                >
                  <td className="px-4 py-3 text-xs text-zinc-400">{i + 1}</td>
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {product.denomination}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                    {product.providerProductId}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        product.status === "ACTIVE"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                      }`}
                    >
                      {product.status === "ACTIVE" ? "ເປີດ" : "ປິດ"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/games/${game.id}/products/${product.id}/edit`}
                      className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                    >
                      ແກ້ໄຂ
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
