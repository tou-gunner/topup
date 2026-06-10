import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { fetchGameById } from "@/features/game/queries-admin";
import { GameForm } from "@/features/game/components/game-form";
import { DeleteGameButton } from "@/features/game/components/delete-game-button";
import type { Game } from "@/features/game/types";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const game = await fetchGameById(id);
  return { title: game ? `ແກ້ໄຂ ${game.name}` : "ບໍ່ພົບເກມ" };
}

export default async function EditGamePage({ params }: Props) {
  const { id } = await params;
  const game = await fetchGameById(id);
  if (!game) notFound();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/games"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
        >
          &larr; ກັບ
        </Link>
        <h2 className="text-xl font-semibold">ແກ້ໄຂ {game.name}</h2>
      </div>
      <div className="max-w-2xl rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <GameForm game={game as Game} />
      </div>
      <div className="max-w-2xl rounded-lg border border-red-200 bg-white p-6 dark:border-red-900 dark:bg-zinc-900">
        <h3 className="text-sm font-medium text-red-600 dark:text-red-400">ລົບເກມ</h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          ຖ້າເກມມີອໍເດີຢູ່ ຈະຖືກປິດແທນການລົບ
        </p>
        <div className="mt-3">
          <DeleteGameButton gameId={game.id} gameName={game.name} />
        </div>
      </div>
    </div>
  );
}
