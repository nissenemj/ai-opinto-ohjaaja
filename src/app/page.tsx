import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <div className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-zinc-200">
        <h1 className="text-3xl font-semibold tracking-tight">AI-opinto-ohjaaja</h1>
        <p className="mt-3 text-zinc-700">
          Kerro kiinnostuksistasi. Saat selkeitä vaihtoehtoja, vertailun, urapolkuja ja
          konkreettiset seuraavat askeleet – erityisesti silloin, kun paikallinen ohjaus ei riitä.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/chat"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-5 py-3 text-white hover:bg-zinc-800"
          >
            Aloita keskustelu
          </Link>
          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-100 px-5 py-3 text-zinc-900 hover:bg-zinc-200"
          >
            Admin
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <Feature title="Tulkinta" desc="Muuttaa 'minua kiinnostaa X' → piirteiksi ja tarpeiksi." />
          <Feature title="Suositukset" desc="Pääala + hybridit + yllättävät mutta loogiset." />
          <Feature title="Jatkokehykset" desc="Kysymykset + testit + oikeat kokeilut arjessa." />
        </div>
      </div>

      <p className="mt-6 text-xs text-zinc-500">
        Huom: Älä jaa arkaluonteisia tietoja. Palvelu ei ole viranomaisohje.
      </p>
    </main>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <div className="text-sm font-medium">{title}</div>
      <div className="mt-1 text-sm text-zinc-700">{desc}</div>
    </div>
  );
}
