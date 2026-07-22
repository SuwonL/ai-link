"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { FamilyRole } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/labels";

const ROLE_OPTIONS: FamilyRole[] = ["father", "grandparent", "family"];

export default function JoinHouseholdPage({ params }: { params: { code: string } }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState<FamilyRole>("father");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const result = store.joinHousehold(params.code, name.trim(), role);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="flex flex-1 flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <div className="text-4xl">👪</div>
        <h1 className="mt-3 text-xl font-bold">가족 공유에 참여해요</h1>
        <p className="mt-2 text-sm text-neutral-500">
          초대 코드 <span className="font-mono font-semibold text-brand-500">{params.code.toUpperCase()}</span>로 참여합니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">이름</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="예: 김민수" autoFocus />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">나와의 관계</span>
          <div className="flex flex-wrap gap-2">
            {ROLE_OPTIONS.map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRole(r)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  role === r
                    ? "border-brand-500 bg-brand-500 text-white"
                    : "border-neutral-300 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                }`}
              >
                {ROLE_LABEL[r]}
              </button>
            ))}
          </div>
        </label>

        {error && <p className="text-sm text-brand-600">{error}</p>}

        <button type="submit" className="btn-primary mt-2 w-full py-3 text-base">
          참여하기
        </button>
      </form>
    </div>
  );
}
