import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchProductById } from "@/features/game/queries-admin";
import { ProductForm, DeleteProductButton } from "@/features/game/components/product-form";
import type { GameProduct } from "@/features/game/types";

type Props = { params: Promise<{ id: string; productId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await params;
  const product = await fetchProductById(productId);
  return { title: product ? `ແກ້ໄຂ ${product.name}` : "ບໍ່ພົບແພັກເກດ" };
}

export default async function EditProductPage({ params }: Props) {
  const { id: gameId, productId } = await params;
  const product = await fetchProductById(productId);
  if (!product || product.gameId !== gameId) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/games/${gameId}/products`}
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
        >
          &larr; ກັບ
        </Link>
        <h2 className="text-xl font-semibold">
          ແກ້ໄຂ {product.name} — {product.game.name}
        </h2>
      </div>
      <div className="max-w-2xl rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <ProductForm gameId={gameId} product={product as GameProduct} />
      </div>
      <div className="max-w-2xl rounded-lg border border-red-200 bg-white p-6 dark:border-red-900 dark:bg-zinc-900">
        <h3 className="text-sm font-medium text-red-600 dark:text-red-400">ລົບແພັກເກດ</h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          ຖ້າແພັກເກດມີອໍເດີຢູ່ ຈະຖືກປິດແທນການລົບ
        </p>
        <div className="mt-3">
          <DeleteProductButton
            gameId={gameId}
            productId={product.id}
            productName={product.name}
          />
        </div>
      </div>
    </div>
  );
}
