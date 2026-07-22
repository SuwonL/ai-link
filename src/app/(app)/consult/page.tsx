"use client";

import { FormEvent, useState } from "react";
import { useAppData, store } from "@/lib/store";
import { MemoryLogEntry } from "@/lib/types";

const SUGGESTIONS = ["아무것도 준비 못했어요", "이번 주에 뭘 사야 하나요?", "예산을 아끼는 방법 알려주세요"];

export default function ConsultPage() {
  const { profile, items, memory } = useAppData();
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const conversation = memory.filter((m): m is MemoryLogEntry => m.kind === "conversation").slice(0, 20).reverse();

  async function ask(q: string) {
    if (!q.trim() || !profile || loading) return;
    setLoading(true);
    setError(null);
    store.logMemory("conversation", `Q. ${q}`);
    try {
      const res = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, profile, items }),
      });
      const data = await res.json();
      store.logMemory("conversation", `A. ${data.reply}`);
    } catch {
      setError("잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
      setQuestion("");
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    ask(question);
  }

  return (
    <div className="flex flex-1 flex-col px-5 py-6">
      <header className="mb-4">
        <h1 className="text-xl font-bold">AI 상담</h1>
        <p className="mt-1 text-sm text-neutral-500">언제든 편하게 물어보세요. 지금 상황에 맞춰 답해드려요.</p>
      </header>

      {conversation.length === 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)} className="btn-secondary text-xs">
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto pb-4">
        {conversation.map((m) => (
          <div
            key={m.id}
            className={`card max-w-[85%] whitespace-pre-line text-sm ${
              m.content.startsWith("Q.") ? "ml-auto bg-brand-500 text-white" : "mr-auto"
            }`}
          >
            {m.content.replace(/^Q\.\s?|^A\.\s?/, "")}
          </div>
        ))}
        {loading && <div className="card mr-auto max-w-[85%] text-sm text-neutral-400">AI가 답변을 준비하고 있어요...</div>}
      </div>

      {error && <p className="mb-2 text-xs text-brand-600">{error}</p>}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="예: 37주인데 아무것도 준비 못했어요"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="btn-primary px-5" disabled={loading}>
          전송
        </button>
      </form>
    </div>
  );
}
