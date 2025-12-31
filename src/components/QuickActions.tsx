"use client";

const presets = [
  { label: "Kiinnostuksen kartoitus", prompt: "Aloita kiinnostuksen kartoitus: kysy 6 täsmäkysymystä ja tee sitten alustava tulkinta + 3 koulutuspolkua." },
  { label: "Koulutuspolut", prompt: "Muodosta 3 vaihtoehtoista koulutuspolkua (nopea / tasapainoinen / kunnianhimoinen) kiinnostukseni perusteella." },
  { label: "Uravertailu", prompt: "Tee uravertailu 3 vaihtoehdolle: työt, palkkakehitys suuntaa-antavasti, riskit, ja mitä pitää osata 12 kuukaudessa." },
  { label: "Hakeminen", prompt: "Selitä miten hakeminen toimii Suomessa (AMK vs yliopisto), ja tee minulle askellista seuraavalle 4 viikolle." }
];

export default function QuickActions({
  disabled,
  onPick
}: { disabled: boolean; onPick: (prompt: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((p) => (
        <button
          key={p.label}
          disabled={disabled}
          onClick={() => onPick(p.prompt)}
          className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs hover:bg-zinc-100 disabled:opacity-50"
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
