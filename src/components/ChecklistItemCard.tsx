"use client";

import { useState } from "react";
import { ChecklistItem } from "@/lib/types";
import { catalogFor } from "@/lib/ai";
import { BUY_RECOMMENDATION_LABEL, TIER_LABEL } from "@/lib/catalog";
import { STATUS_LABEL, STATUS_OPTIONS } from "@/lib/labels";
import { formatKrw } from "@/lib/timeline";
import { store } from "@/lib/store";

const TIER_STYLE: Record<ChecklistItem["tier"], string> = {
  essential: "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
  recommended: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  optional: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  not_recommended: "bg-neutral-200 text-neutral-500 line-through dark:bg-neutral-800 dark:text-neutral-500",
};

export default function ChecklistItemCard({ item }: { item: ChecklistItem }) {
  const [open, setOpen] = useState(false);
  const catalog = catalogFor(item);

  return (
    <div className="card">
      <button className="flex w-full items-start justify-between gap-3 text-left" onClick={() => setOpen((v) => !v)}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{item.name}</p>
            <span className={`badge shrink-0 ${TIER_STYLE[item.tier]}`}>{TIER_LABEL[item.tier]}</span>
          </div>
          <p className="mt-0.5 text-xs text-neutral-400">{item.category}</p>
          {item.updatedByName && (
            <p className="mt-1 text-xs text-neutral-400">최근 업데이트: {item.updatedByName}</p>
          )}
        </div>
        <span className="shrink-0 text-neutral-400">{open ? "▲" : "▼"}</span>
      </button>

      <div className="mt-3 flex items-center gap-2">
        <select
          className="input flex-1 py-1.5 text-xs"
          value={item.status}
          onChange={(e) => store.updateChecklistItem(item.id, { status: e.target.value as ChecklistItem["status"] })}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      {open && (
        <div className="mt-3 flex flex-col gap-3 border-t border-neutral-100 pt-3 text-sm dark:border-neutral-800">
          {catalog && (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <InfoBox label="신품 평균가" value={formatKrw(catalog.avgPriceNew)} />
                <InfoBox label="중고 평균가" value={formatKrw(catalog.avgPriceUsed)} />
                <InfoBox label="구매 만족도" value={`${catalog.satisfactionRate}%`} />
                <InfoBox label="산모 추천율" value={`${catalog.recommendRate}%`} />
                <InfoBox label="추천 구매 시기" value={catalog.recommendedTiming} />
                <InfoBox label="실제 사용 기간" value={catalog.avgUsagePeriod} />
              </div>
              <div className="rounded-lg bg-brand-50 p-3 text-xs leading-relaxed text-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
                <p className="mb-1 font-semibold">
                  AI 추천 · {BUY_RECOMMENDATION_LABEL[catalog.buyRecommendation]}
                </p>
                <p>{catalog.aiOpinion}</p>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs text-neutral-500">
              수량
              <input
                type="number"
                min={0}
                className="input mt-1 py-1.5"
                value={item.quantity}
                onChange={(e) => store.updateChecklistItem(item.id, { quantity: Number(e.target.value) })}
              />
            </label>
            <label className="text-xs text-neutral-500">
              가격
              <input
                type="number"
                min={0}
                className="input mt-1 py-1.5"
                value={item.price ?? ""}
                placeholder="원"
                onChange={(e) => store.updateChecklistItem(item.id, { price: e.target.value ? Number(e.target.value) : null })}
              />
            </label>
          </div>
          <label className="text-xs text-neutral-500">
            메모
            <textarea
              className="input mt-1"
              rows={2}
              value={item.memo}
              onChange={(e) => store.updateChecklistItem(item.id, { memo: e.target.value })}
            />
          </label>
        </div>
      )}
    </div>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-neutral-50 p-2 dark:bg-neutral-800/60">
      <p className="text-[11px] text-neutral-400">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
