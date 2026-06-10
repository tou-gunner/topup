import { SITE_NAME } from "@/shared/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-lg px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
        &copy; {new Date().getFullYear()} {SITE_NAME}. ສະຫງວນລິຂະສິດ.
      </div>
    </footer>
  );
}
