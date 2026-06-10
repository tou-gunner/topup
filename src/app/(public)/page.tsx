import { fetchGames } from "@/features/game/queries";
import { GameCard } from "@/features/game/components/game-card";
import { SITE_NAME } from "@/shared/lib/constants";

export default async function HomePage() {
  const games = await fetchGames();

  return (
    <div className="flex flex-col gap-6 py-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          {SITE_NAME}
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          ເຕີມເງິນເກມທີ່ທ່ານມັກ ທັນທີ
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {games.length === 0 && (
        <p className="py-8 text-center text-sm text-zinc-400">
          ບໍ່ມີເກມໃນຂະນະນີ້
        </p>
      )}
    </div>
  );
}
