"use client";

type ModelResponse = {
  final_answer: string;
  summary_json: {
    recommended_fields?: {
      title: string;
      why: string;
      who_fits: string;
      learn: string;
      careers: string[];
      try_steps: string[];
    }[];
    rationale?: string[];
    next_steps?: string[];
    uncertainty_flags?: string[];
  };
  uncertainty: string[];
  citations: { id: number; name: string; institution: string; city: string }[];
};

export default function RecommendationCards({ model }: { model: ModelResponse }) {
  const fields = model.summary_json?.recommended_fields ?? [];

  if (fields.length === 0) {
    return (
      <div className="text-sm text-zinc-500">
        Ei suosituksia saatavilla. Kokeile tarkentaa hakua.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {fields.map((f, idx) => (
        <div key={idx} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
          <div className="font-medium text-zinc-900">{f.title}</div>
          <div className="mt-1 text-sm text-zinc-700">{f.why}</div>

          <div className="mt-3 grid gap-2 text-xs">
            <div>
              <span className="font-medium text-zinc-700">Kenelle sopii:</span>{" "}
              <span className="text-zinc-600">{f.who_fits}</span>
            </div>
            <div>
              <span className="font-medium text-zinc-700">Mitä opit:</span>{" "}
              <span className="text-zinc-600">{f.learn}</span>
            </div>
            {f.careers && f.careers.length > 0 && (
              <div>
                <span className="font-medium text-zinc-700">Uramahdollisuudet:</span>{" "}
                <span className="text-zinc-600">{f.careers.join(", ")}</span>
              </div>
            )}
            {f.try_steps && f.try_steps.length > 0 && (
              <div>
                <span className="font-medium text-zinc-700">Kokeile:</span>
                <ul className="mt-1 list-disc pl-4 text-zinc-600">
                  {f.try_steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
