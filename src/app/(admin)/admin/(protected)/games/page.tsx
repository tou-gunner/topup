import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { fetchAllGames } from "@/features/game/queries-admin";

export const metadata: Metadata = {
  title: "ຈັດການເກມ",
};

export default async function AdminGamesPage() {
  const games = await fetchAllGames();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">ເກມ ({games.length})</h2>
        <Link
          href="/admin/games/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + ເພີ່ມເກມ
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
            <tr>
              <th className="px-4 py-3 font-medium">ເກມ</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Provider</th>
              <th className="px-4 py-3 font-medium text-center">ແພັກເກດ</th>
              <th className="px-4 py-3 font-medium text-center">ອໍເດີ</th>
              <th className="px-4 py-3 font-medium">ສະຖານະ</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {games.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  ຍັງບໍ່ມີເກມ
                </td>
              </tr>
            ) : (
              games.map((game) => (
                <tr
                  key={game.id}
                  className="bg-white hover:bg-zinc-50 dark:bg-zinc-950 dark:hover:bg-zinc-900"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {game.icon ? (
                        <Image
                          src={game.icon}
                          alt={game.name}
                          width={32}
                          height={32}
                          className="rounded"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded bg-zinc-200 text-xs dark:bg-zinc-700">
                          ?
                        </div>
                      )}
                      <span className="font-medium">{game.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                    {game.slug}
                  </td>
                  <td className="px-4 py-3 text-xs">{game.provider}</td>
                  <td className="px-4 py-3 text-center">{game._count.products}</td>
                  <td className="px-4 py-3 text-center">{game._count.orders}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        game.status === "ACTIVE"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                      }`}
                    >
                      {game.status === "ACTIVE" ? "ເປີດ" : "ປິດ"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/games/${game.id}/products`}
                        className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                      >
                        ແພັກເກດ
                      </Link>
                      <Link
                        href={`/admin/games/${game.id}/edit`}
                        className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
                      >
                        ແກ້ໄຂ
                      </Link>
                    </div>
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
