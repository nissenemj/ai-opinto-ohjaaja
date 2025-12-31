"use client";

import { useState } from "react";

export default function ChatComposer({
  disabled,
  onSend
}: { disabled: boolean; onSend: (text: string) => void }) {
  const [text, setText] = useState("");

  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t || disabled) return;
        setText("");
        onSend(t);
      }}
    >
      <input
        className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-sm"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Kerro kiinnostuksistasi…"
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled}
        className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800 disabled:opacity-50"
      >
        Lähetä
      </button>
    </form>
  );
}
