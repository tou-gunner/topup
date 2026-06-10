import Link from "next/link";
import Image from "next/image";
import type { Game } from "@/generated/prisma/client";

export function GameCard({ game }: { game: Game }) {
  return (
    <Link
      href={`/${game.slug}`}
      className="group flex flex-col items-center gap-2 rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-300 hover:shadow-md active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
    >
      <div className="relative h-16 w-16 overflow-hidden rounded-xl">
        {game.icon ? (
          <Image
            src={game.icon}
            alt={game.name}
            fill
            className="object-cover"
            sizes="64px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-100 text-xl font-bold text-zinc-400 dark:bg-zinc-800">
            {game.name[0]}
          </div>
        )}
      </div>
      <span className="text-center text-sm font-medium leading-tight">
        {game.name}
      </span>
    </Link>
  );
}
