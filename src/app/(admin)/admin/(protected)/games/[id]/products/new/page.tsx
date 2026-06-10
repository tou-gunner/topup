import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchGameById } from "@/features/game/queries-admin";
import { ProductForm } from "@/features/game/components/product-form";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const game = await fetchGameById(id);
  return { title: game ? `ເພີ່ມແພັກເກດ — ${game.name}` : "ບໍ່ພົບເກມ" };
}

export default async function NewProductPage({ params }: Props) {
  const { id } = await params;
  const game = await fetchGameById(id);
  if (!game) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/games/${game.id}/products`}
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
        >
          &larr; ກັບ
        </Link>
        <h2 className="text-xl font-semibold">ເພີ່ມແພັກເກດ — {game.name}</h2>
      </div>
      <div className="max-w-2xl rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <ProductForm gameId={game.id} />
      </div>
    </div>
  );
}
