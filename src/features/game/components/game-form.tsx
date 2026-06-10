"use client";

import { useActionState } from "react";
import {
  createGame,
  updateGame,
  type GameActionState,
} from "@/features/game/actions";
import type { Game } from "@/features/game/types";

const initialState: GameActionState = {};

export function GameForm({ game }: { game?: Game }) {
  const action = game ? updateGame : createGame;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {game && <input type="hidden" name="gameId" value={game.id} />}

      {state.error && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="ຊື່ເກມ"
          name="name"
          required
          defaultValue={game?.name}
          error={state.fieldErrors?.name}
        />
        <Field
          label="Slug"
          name="slug"
          required
          defaultValue={game?.slug}
          placeholder="e.g. free-fire"
          error={state.fieldErrors?.slug}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Provider"
          name="provider"
          defaultValue={game?.provider ?? "codashop"}
          error={state.fieldErrors?.provider}
        />
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            ສະຖານະ
          </label>
          <select
            name="status"
            defaultValue={game?.status ?? "ACTIVE"}
            className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            <option value="ACTIVE">ເປີດ</option>
            <option value="INACTIVE">ປິດ</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            ໄອຄອນ
          </label>
          {game?.icon && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              ມີຮູບແລ້ວ — ອັບໂຫລດໃໝ່ເພື່ອແທນທີ່
            </p>
          )}
          <input
            type="file"
            name="iconFile"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            className="mt-1 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-1.5 file:text-sm file:font-medium dark:file:bg-zinc-800"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            ແບນເນີ
          </label>
          {game?.banner && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              ມີຮູບແລ້ວ — ອັບໂຫລດໃໝ່ເພື່ອແທນທີ່
            </p>
          )}
          <input
            type="file"
            name="bannerFile"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            className="mt-1 block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-1.5 file:text-sm file:font-medium dark:file:bg-zinc-800"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending
            ? "ກຳລັງບັນທຶກ..."
            : game
              ? "ບັນທຶກການແກ້ໄຂ"
              : "ສ້າງເກມ"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  required,
  defaultValue,
  placeholder,
  error,
}: {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  error?: string[];
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <input
        name={name}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="mt-1 block w-full rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800"
      />
      {error?.map((e) => (
        <p key={e} className="mt-1 text-xs text-red-600 dark:text-red-400">
          {e}
        </p>
      ))}
    </div>
  );
}
