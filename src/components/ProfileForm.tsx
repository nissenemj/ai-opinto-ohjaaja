"use client";

export type ProfileState = {
  interests?: string;
  strengths?: string;
  values?: string;
  location_pref?: "kaupunki" | "etä" | "molemmat";
  duration_pref?: "lyhyt" | "keskipitkä" | "pitkä";
  math_coding?: "ei" | "jonkin_verran" | "kyllä";
  people_vs_data?: "ihmiset" | "data" | "molemmat";
  risk?: "matala" | "keskitaso" | "korkea";
};

export default function ProfileForm({
  value,
  onChange
}: { value: ProfileState | null; onChange: (v: ProfileState) => void }) {
  const v = value ?? {};

  return (
    <div className="space-y-3">
      <Field label="Kiinnostuksen kohteet (vapaa teksti)">
        <textarea className="w-full rounded-xl border border-zinc-200 p-2 text-sm"
          value={v.interests ?? ""}
          onChange={(e) => onChange({ ...v, interests: e.target.value })}
          rows={2}
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label="Paikka / etä"
          value={v.location_pref ?? "molemmat"}
          onChange={(x) => onChange({ ...v, location_pref: x as ProfileState["location_pref"] })}
          options={[
            ["molemmat", "Molemmat"],
            ["kaupunki", "Kaupunki / lähiopetus"],
            ["etä", "Etä / monimuoto"]
          ]}
        />
        <Select
          label="Kesto"
          value={v.duration_pref ?? "keskipitkä"}
          onChange={(x) => onChange({ ...v, duration_pref: x as ProfileState["duration_pref"] })}
          options={[
            ["lyhyt", "Lyhyt (1–2 v)"],
            ["keskipitkä", "Keskipitkä (3–4 v)"],
            ["pitkä", "Pitkä (5+ v)"]
          ]}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label="Matikka / koodaus"
          value={v.math_coding ?? "jonkin_verran"}
          onChange={(x) => onChange({ ...v, math_coding: x as ProfileState["math_coding"] })}
          options={[
            ["ei", "Mieluummin ei"],
            ["jonkin_verran", "Jonkin verran ok"],
            ["kyllä", "Kyllä, anna tulla"]
          ]}
        />
        <Select
          label="Ihmiset vs data"
          value={v.people_vs_data ?? "molemmat"}
          onChange={(x) => onChange({ ...v, people_vs_data: x as ProfileState["people_vs_data"] })}
          options={[
            ["ihmiset", "Ihmiset"],
            ["data", "Data"],
            ["molemmat", "Molemmat"]
          ]}
        />
      </div>

      <Select
        label="Riskinsietokyky"
        value={v.risk ?? "keskitaso"}
        onChange={(x) => onChange({ ...v, risk: x as ProfileState["risk"] })}
        options={[
          ["matala", "Matala"],
          ["keskitaso", "Keskitaso"],
          ["korkea", "Korkea"]
        ]}
      />

      <Field label="Vahvuudet (vapaa teksti)">
        <textarea className="w-full rounded-xl border border-zinc-200 p-2 text-sm"
          value={v.strengths ?? ""}
          onChange={(e) => onChange({ ...v, strengths: e.target.value })}
          rows={2}
        />
      </Field>

      <Field label="Arvot / reunaehdot (esim. raha, merkitys, vakaus, luovuus)">
        <textarea className="w-full rounded-xl border border-zinc-200 p-2 text-sm"
          value={v.values ?? ""}
          onChange={(e) => onChange({ ...v, values: e.target.value })}
          rows={2}
        />
      </Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-medium text-zinc-700">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function Select({
  label, value, onChange, options
}: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div>
      <div className="text-xs font-medium text-zinc-700">{label}</div>
      <select
        className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </div>
  );
}
