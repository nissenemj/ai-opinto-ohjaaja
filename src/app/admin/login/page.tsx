"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) {
      setErr("Virheellinen sähköposti tai salasana.");
      return;
    }
    router.push("/admin/programs");
  }

  return (
    <main className="mx-auto max-w-md px-5 py-10">
      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200">
        <h1 className="text-xl font-semibold">Admin kirjautuminen</h1>

        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          <div>
            <div className="text-xs font-medium text-zinc-700">Email</div>
            <input className="mt-1 w-full rounded-xl border border-zinc-200 p-2 text-sm"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-700">Salasana</div>
            <input type="password" className="mt-1 w-full rounded-xl border border-zinc-200 p-2 text-sm"
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {err && <div className="rounded-xl border border-red-200 bg-red-50 p-2 text-sm text-red-700">{err}</div>}

          <button className="w-full rounded-xl bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-800">
            Kirjaudu
          </button>
        </form>
      </div>
    </main>
  );
}
