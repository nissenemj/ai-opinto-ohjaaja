"use client";

export default function MessageBubble({
  role,
  content,
  isDraft
}: { role: "user" | "assistant"; content: string; isDraft?: boolean }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
          isUser
            ? "bg-zinc-900 text-white"
            : isDraft
            ? "bg-zinc-100 text-zinc-600 italic"
            : "bg-zinc-100 text-zinc-900"
        }`}
      >
        <div className="whitespace-pre-wrap">{content}</div>
      </div>
    </div>
  );
}
