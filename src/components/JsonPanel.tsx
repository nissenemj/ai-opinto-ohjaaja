"use client";

import { useState } from "react";

export default function JsonPanel({ title, value }: { title: string; value: unknown }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="text-xs font-medium text-zinc-700 hover:underline"
      >
        {open ? "▼" : "▶"} {title}
      </button>
      {open && (
        <pre className="mt-2 max-h-64 overflow-auto rounded-xl bg-zinc-50 p-3 text-xs">
          {JSON.stringify(value, null, 2)}
        </pre>
      )}
    </div>
  );
}
