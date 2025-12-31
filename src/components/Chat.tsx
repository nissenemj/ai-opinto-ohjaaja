"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Banner from "./Banner";
import HeaderBar from "./HeaderBar";
import QuickActions from "./QuickActions";
import ProfileForm, { ProfileState } from "./ProfileForm";
import ChatComposer from "./ChatComposer";
import MessageBubble from "./MessageBubble";
import RecommendationCards from "./RecommendationCards";
import JsonPanel from "./JsonPanel";

type Msg = { role: "user" | "assistant"; content: string };
type ModelResponse = {
  final_answer: string;
  summary_json: unknown;
  uncertainty: string[];
  citations: { id: number; name: string; institution: string; city: string }[];
};

export default function Chat() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [profile, setProfile] = useState<ProfileState | null>(null);

  const [streaming, setStreaming] = useState(false);
  const [draftAssistant, setDraftAssistant] = useState<string>("");

  const [lastStructured, setLastStructured] = useState<ModelResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Start session on first load (or reuse from localStorage)
    const existing = localStorage.getItem("aioo_session_id");
    if (existing) {
      setSessionId(existing);
      fetch(`/api/sessions?sessionId=${encodeURIComponent(existing)}`)
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (!data) return;
          setMessages(data.messages ?? []);
          setProfile(data.profile ?? null);
        })
        .catch(() => {});
      return;
    }

    fetch("/api/sessions", { method: "POST" })
      .then((r) => r.json())
      .then((d) => {
        localStorage.setItem("aioo_session_id", d.sessionId);
        setSessionId(d.sessionId);
      })
      .catch(() => setError("Sessio ei käynnistynyt (palvelin tai tietokanta alhaalla)."));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, draftAssistant, lastStructured]);

  const canSend = useMemo(() => !!sessionId && !streaming, [sessionId, streaming]);

  async function onSend(text: string) {
    if (!sessionId) return;
    setError(null);
    setLastStructured(null);
    setDraftAssistant("");

    const newMsgs = [...messages, { role: "user", content: text } as const];
    setMessages(newMsgs);
    setStreaming(true);

    try {
      const res = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: text,
          profile
        })
      });

      if (!res.ok || !res.body) {
        const t = await res.text().catch(() => "");
        throw new Error(t || "LLM- tai palvelinvirhe.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        // Simple streaming protocol:
        // Server sends lines starting with:
        // "DATA:" for incremental assistant text,
        // "FINALJSON:" for the final structured JSON payload.
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (line.startsWith("DATA:")) {
            setDraftAssistant((prev) => prev + line.slice(5));
          } else if (line.startsWith("FINALJSON:")) {
            const jsonStr = line.slice("FINALJSON:".length);
            try {
              const parsed = JSON.parse(jsonStr) as ModelResponse;
              setLastStructured(parsed);
              setMessages((prev) => [...prev, { role: "assistant", content: parsed.final_answer }]);
              setDraftAssistant("");
            } catch {
              setMessages((prev) => [...prev, { role: "assistant", content: draftAssistant || "Vastaus saatiin, mutta jäsentäminen epäonnistui." }]);
              setDraftAssistant("");
            }
          } else if (line.startsWith("ERROR:")) {
            throw new Error(line.slice("ERROR:".length));
          }
        }
      }
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "Tuntematon virhe.";
      setError(errorMessage);
    } finally {
      setStreaming(false);
    }
  }

  async function onDeleteConversation() {
    if (!sessionId) return;
    setError(null);
    const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/delete`, { method: "POST" });
    if (!res.ok) {
      setError("Poisto epäonnistui. Yritä hetken päästä.");
      return;
    }
    setMessages([]);
    setLastStructured(null);
    setDraftAssistant("");
  }

  return (
    <div className="space-y-4">
      <HeaderBar onDelete={onDeleteConversation} />

      <Banner text="Älä jaa arkaluonteista tietoa (henkilötunnus, osoite, terveystiedot, salasanat). Tämä on ohjaava keskustelutyökalu, ei viranomaispalvelu." />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200">
          <QuickActions
            disabled={!canSend}
            onPick={(preset) => onSend(preset)}
          />

          <div className="mt-4 space-y-3">
            {messages.map((m, idx) => (
              <MessageBubble key={idx} role={m.role} content={m.content} />
            ))}

            {streaming && (
              <MessageBubble role="assistant" content={draftAssistant || "Kirjoittaa…"} isDraft />
            )}

            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="mt-4">
            <ChatComposer disabled={!canSend} onSend={onSend} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200">
            <div className="text-sm font-semibold">Profiili (valinnainen)</div>
            <div className="mt-1 text-sm text-zinc-600">
              Täyttö parantaa suositusten osuvuutta. Voit jättää tyhjäksi.
            </div>
            <div className="mt-3">
              <ProfileForm
                value={profile}
                onChange={(p) => setProfile(p)}
              />
            </div>
          </div>

          {lastStructured?.summary_json && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200">
              <div className="text-sm font-semibold">Suositukset</div>
              <div className="mt-3">
                <RecommendationCards model={lastStructured as ModelResponse & { summary_json: { recommended_fields?: { title: string; why: string; who_fits: string; learn: string; careers: string[]; try_steps: string[]; }[]; }; }} />
              </div>
            </div>
          )}

          {lastStructured && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-zinc-200">
              <JsonPanel title="Yhteenveto (JSON)" value={lastStructured.summary_json} />
              <div className="mt-3">
                <div className="text-xs font-medium text-zinc-700">Epävarmuudet</div>
                <ul className="mt-1 list-disc pl-5 text-xs text-zinc-600">
                  {(lastStructured.uncertainty ?? []).map((u, i) => <li key={i}>{u}</li>)}
                </ul>

                <div className="mt-3 text-xs font-medium text-zinc-700">Lähteet (ohjelmatietokanta)</div>
                <ul className="mt-1 list-disc pl-5 text-xs text-zinc-600">
                  {(lastStructured.citations ?? []).map((c) => (
                    <li key={c.id}>
                      #{c.id} — {c.name} ({c.institution}, {c.city})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
