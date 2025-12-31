"use client";

import Link from "next/link";

export default function HeaderBar({ onDelete }: { onDelete: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <Link href="/" className="text-sm font-semibold hover:underline">AI-opinto-ohjaaja</Link>
      <button
        onClick={onDelete}
        className="rounded-xl bg-zinc-100 px-3 py-2 text-xs hover:bg-zinc-200"
      >
        Poista keskustelu
      </button>
    </div>
  );
}
