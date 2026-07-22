"use client";

import Link from "next/link";
import { useAppData } from "@/lib/store";
import { buildMemoryBanner, essentialProgress, overallProgress, thisWeekRecommendations } from "@/lib/ai";
import { getCurrentPhase, getDday, PHASE_LABEL } from "@/lib/timeline";
import { TIER_LABEL } from "@/lib/catalog";
import { store } from "@/lib/store";

export default function DashboardPage() {
  const { profile, items, memory, household } = useAppData();
  if (!profile) return null;

  const banner = buildMemoryBanner(profile, items);
  const essential = essentialProgress(items);
  const overall = overallProgress(items);
  const phase = getCurrentPhase(profile);
  const showBirthButton = !profile.babyBirthDate && profile.dueDate && getDday(profile.dueDate) <= 0;
  const recommendations = thisWeekRecommendations(profile, items).slice(0, 4);
  const recentActivity = memory.slice(0, 4);

  return (
    <div className="flex flex-col gap-5 px-5 py-6">
      <header>
        <p className="text-sm text-neutral-500">{profile.displayName}님, 안녕하세요</p>
        <h1 className="text-xl font-bold">{PHASE_LABEL[phase]} 단계예요</h1>
      </header>

      <section className="card bg-brand-500 text-white">
        <p className="text-sm opacity-90">AI가 기억하고 있어요</p>
        <div className="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed">
          {banner.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
        {showBirthButton && (
          <button
            className="btn-secondary mt-3 bg-white/90 text-brand-600"
            onClick={() => store.markBabyBorn(new Date().toISOString().slice(0, 10))}
          >
            아기가 태어났어요 🎉
          </button>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="text-xs text-neutral-500">필수 준비물</p>
          <p className="mt-1 text-2xl font-bold text-brand-500">{essential.percent}%</p>
          <p className="text-xs text-neutral-400">{essential.completed}/{essential.total} 완료</p>
        </div>
        <div className="card">
          <p className="text-xs text-neutral-500">전체 준비율</p>
          <p className="mt-1 text-2xl font-bold">{overall.percent}%</p>
          <p className="text-xs text-neutral-400">{overall.completed}/{overall.total} 완료</p>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">이번 주 추천 구매 목록</h2>
          <Link href="/checklist" className="text-xs text-brand-500">
            전체보기
          </Link>
        </div>
        {recommendations.length === 0 ? (
          <div className="card text-sm text-neutral-500">지금 당장 결정할 항목이 없어요. 잘 준비하고 계세요!</div>
        ) : (
          <div className="flex flex-col gap-2">
            {recommendations.map((item) => (
              <Link key={item.id} href="/checklist" className="card flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-neutral-400">{item.category}</p>
                </div>
                <span
                  className={`badge ${
                    item.tier === "essential" ? "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" : "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
                  }`}
                >
                  {TIER_LABEL[item.tier]}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {household && household.members.length > 1 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">가족 활동</h2>
            <Link href="/family" className="text-xs text-brand-500">
              전체보기
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            {recentActivity.map((m) => (
              <div key={m.id} className="card text-sm text-neutral-600 dark:text-neutral-300">
                {m.content}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
