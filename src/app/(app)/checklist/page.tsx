"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAppData } from "@/lib/store";
import { store } from "@/lib/store";
import { ChecklistTier } from "@/lib/types";
import { TIER_LABEL } from "@/lib/catalog";
import ChecklistItemCard from "@/components/ChecklistItemCard";

const TIER_FILTERS: (ChecklistTier | "all")[] = ["all", "essential", "recommended", "optional", "not_recommended"];

export default function ChecklistPage() {
  const { items } = useAppData();
  const [filter, setFilter] = useState<ChecklistTier | "all">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("기타");

  const filtered = useMemo(() => (filter === "all" ? items : items.filter((i) => i.tier === filter)), [items, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const item of filtered) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    store.addChecklistItem({ name: newName.trim(), category: newCategory.trim() || "기타" });
    setNewName("");
    setShowAdd(false);
  }

  return (
    <div className="flex flex-col gap-4 px-5 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">체크리스트</h1>
        <button className="btn-secondary text-xs" onClick={() => setShowAdd((v) => !v)}>
          + 항목 추가
        </button>
      </header>

      {showAdd && (
        <form onSubmit={handleAdd} className="card flex flex-col gap-2">
          <input className="input" placeholder="품목명" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus />
          <input className="input" placeholder="카테고리 (예: 외출용품)" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
          <button type="submit" className="btn-primary py-2 text-sm">
            추가하기
          </button>
        </form>
      )}

      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {TIER_FILTERS.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              filter === t
                ? "border-brand-500 bg-brand-500 text-white"
                : "border-neutral-300 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
            }`}
          >
            {t === "all" ? "전체" : TIER_LABEL[t]}
          </button>
        ))}
      </div>

      {grouped.map(([category, categoryItems]) => (
        <section key={category}>
          <h2 className="mb-2 text-sm font-semibold text-neutral-500">{category}</h2>
          <div className="flex flex-col gap-2">
            {categoryItems.map((item) => (
              <ChecklistItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}

      {grouped.length === 0 && <p className="py-10 text-center text-sm text-neutral-400">해당 조건의 준비물이 없어요.</p>}
    </div>
  );
}
