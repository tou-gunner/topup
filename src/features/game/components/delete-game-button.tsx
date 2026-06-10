"use client";

import { useState } from "react";
import { deleteGame } from "@/features/game/actions";

export function DeleteGameButton({
  gameId,
  gameName,
}: {
  gameId: string;
  gameName: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/20"
      >
        ລົບເກມ
      </button>
    );
  }

  return (
    <form action={deleteGame} className="flex items-center gap-3">
      <input type="hidden" name="gameId" value={gameId} />
      <p className="text-sm text-red-600 dark:text-red-400">
        ຢືນຢັນລົບ &quot;{gameName}&quot;?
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
