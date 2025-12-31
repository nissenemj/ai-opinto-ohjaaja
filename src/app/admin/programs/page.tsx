"use client";

import { useState } from "react";
import AdminGuard from "@/components/AdminGuard";

export default function AdminProgramsPage() {
  const [csvText, setCsvText] = useState("");
  const [result, setResult] = useState<string | null>(null);

  async function upload() {
    setResult(null);
    const res = await fetch("/api/admin/programs/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csvText })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setResult("Upload epäonnistui.");
    else setResult(`Valmis: ok=${data.ok}, failed=${data.failed}`);
  }

  return (
    <AdminGuard>
      <main className="mx-auto max-w-3xl px-5 py-8">
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
          <h1 className="text-xl font-semibold">Ohjelmatietokanta – CSV upload</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Liitä CSV (header mukana). tags erotellaan merkillä <code>|</code>.
            Upload luo embeddingit ja päivittää ohjelmat.
          </p>

          <textarea
            className="mt-4 h-64 w-full rounded-xl border border-zinc-200 p-3 font-mono text-xs"
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="name,institution,city,level,duration,description,tags,prerequisites,outcomes,url"
          />

          <div className="mt-3 flex gap-2">
            <button
              onClick={upload}
              className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800"
            >
              Tuo data
            </button>
            <button
              onClick={() => setCsvText("")}
              className="rounded-xl bg-zinc-100 px-4 py-2 text-sm text-zinc-900 hover:bg-zinc-200"
            >
              Tyhjennä
            </button>
          </div>

          {result && (
            <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm">
              {result}
            </div>
          )}
        </div>
      </main>
    </AdminGuard>
  );
}
