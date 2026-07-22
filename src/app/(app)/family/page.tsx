"use client";

import { useMemo, useState } from "react";
import { useAppData, store } from "@/lib/store";
import { ROLE_LABEL } from "@/lib/labels";

export default function FamilyPage() {
  const { household, currentMemberId, memory } = useAppData();
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  const shareLink = useMemo(() => {
    if (!household) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/family/join/${household.inviteCode}`;
  }, [household]);

  if (!household) return null;

  async function copy(text: string, which: "code" | "link") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // clipboard unavailable — user can still select the text manually
    }
  }

  return (
    <div className="flex flex-col gap-5 px-5 py-6">
      <header>
        <h1 className="text-xl font-bold">가족 공유</h1>
        <p className="mt-1 text-sm text-neutral-500">남편, 조부모, 가족과 준비 상황을 함께 확인하고 체크해요.</p>
      </header>

      <section className="card bg-brand-500 text-white">
        <p className="text-sm opacity-90">초대 코드</p>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="text-3xl font-bold tracking-widest">{household.inviteCode}</p>
          <button className="btn-secondary bg-white/90 text-brand-600" onClick={() => copy(household.inviteCode, "code")}>
            {copied === "code" ? "복사됨!" : "복사"}
          </button>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-xs">
          <span className="min-w-0 flex-1 truncate">{shareLink}</span>
          <button className="shrink-0 font-semibold underline" onClick={() => copy(shareLink, "link")}>
            {copied === "link" ? "복사됨" : "링크 복사"}
          </button>
        </div>
        <button className="mt-3 text-xs opacity-90 underline" onClick={() => store.regenerateInviteCode()}>
          코드 재발급
        </button>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold">참여 가족 ({household.members.length}명)</h2>
        <div className="flex flex-col gap-2">
          {household.members.map((m) => (
            <div key={m.id} className="card flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">
                  {m.displayName} {m.id === currentMemberId && <span className="text-xs text-brand-500">(나)</span>}
                </p>
                <p className="text-xs text-neutral-400">{ROLE_LABEL[m.role]}</p>
              </div>
              <span className="text-xs text-neutral-400">{new Date(m.joinedAt).toLocaleDateString("ko-KR")} 참여</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold">가족 활동 기록</h2>
        <div className="flex flex-col gap-2">
          {memory.length === 0 && <p className="text-sm text-neutral-400">아직 활동 기록이 없어요.</p>}
          {memory.map((m) => (
            <div key={m.id} className="card">
              <p className="text-sm">{m.content}</p>
              <p className="mt-1 text-xs text-neutral-400">{new Date(m.createdAt).toLocaleString("ko-KR")}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
