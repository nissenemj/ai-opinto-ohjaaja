"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/admin/ping").then((r) => {
      if (r.ok) setOk(true);
      else {
        setOk(false);
        router.replace("/admin/login");
      }
    }).catch(() => {
      setOk(false);
      router.replace("/admin/login");
    });
  }, [router]);

  if (ok === null) return <div className="p-6 text-sm text-zinc-600">Tarkistetaan kirjautuminen…</div>;
  if (!ok) return null;
  return <>{children}</>;
}
