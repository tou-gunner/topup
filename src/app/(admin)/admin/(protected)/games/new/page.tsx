import type { Metadata } from "next";
import Link from "next/link";
import { GameForm } from "@/features/game/components/game-form";

export const metadata: Metadata = {
  title: "ເພີ່ມເກມໃໝ່",
};

export default function NewGamePage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/games"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400"
        >
          &larr; ກັບ
        </Link>
        <h2 className="text-xl font-semibold">ເພີ່ມເກມໃໝ່</h2>
      </div>
      <div className="max-w-2xl rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <GameForm />
      </div>
    </div>
  );
}
