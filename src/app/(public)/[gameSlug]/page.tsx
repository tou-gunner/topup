import { notFound } from "next/navigation";
import { fetchGameBySlug } from "@/features/game/queries";
import { OrderForm } from "@/features/order/components/order-form";
import Image from "next/image";
import type { Metadata } from "next";

type Props = { params: Promise<{ gameSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { gameSlug } = await params;
  const game = await fetchGameBySlug(gameSlug);
  if (!game) return {};
  return { title: `ເຕີມເງິນ ${game.name}` };
}

export default async function GamePage({ params }: Props) {
  const { gameSlug } = await params;
  const game = await fetchGameBySlug(gameSlug);

  if (!game || game.status !== "ACTIVE") notFound();

  return (
    <div className="flex flex-col gap-6 py-4">
      {/* Game header */}
      <div className="flex items-center gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
          {game.icon ? (
            <Image
              src={game.icon}
              alt={game.name}
              fill
              className="object-cover"
              sizes="56px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-lg font-bold text-zinc-400 dark:bg-zinc-800">
              {game.name[0]}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-xl font-bold">{game.name}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            ເລືອກແພັກເກດ ແລ້ວປ້ອນ Player ID ຂອງທ່ານ
          </p>
        </div>
      </div>

      {/* Order form */}
      <OrderForm game={game} products={game.products} />
    </div>
  );
}
