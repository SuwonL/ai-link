import { CatalogItem, ChecklistItem, Profile } from "./types";
import { CATALOG, TIER_LABEL } from "./catalog";
import { STATUS_DONE, STATUS_LABEL } from "./labels";
import { getCurrentPhase, getDday, getPregnancyWeek, PHASE_LABEL } from "./timeline";

export interface Progress {
  completed: number;
  total: number;
  percent: number;
}

export function essentialProgress(items: ChecklistItem[]): Progress {
  const essentials = items.filter((i) => i.tier === "essential");
  const completed = essentials.filter((i) => STATUS_DONE.includes(i.status)).length;
  const total = essentials.length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

export function overallProgress(items: ChecklistItem[]): Progress {
  const relevant = items.filter((i) => i.tier !== "not_recommended");
  const completed = relevant.filter((i) => STATUS_DONE.includes(i.status) || i.status === "not_needed").length;
  const total = relevant.length;
  return { completed, total, percent: total === 0 ? 0 : Math.round((completed / total) * 100) };
}

/** AI Memory 배너: "지난번에 ~", "현재 ~주차입니다" 같은 기억 기반 문장 생성 */
export function buildMemoryBanner(profile: Profile, items: ChecklistItem[]): string[] {
  const lines: string[] = [];

  if (profile.babyBirthDate) {
    const phase = getCurrentPhase(profile);
    lines.push(`${profile.displayName}님, 지금은 '${PHASE_LABEL[phase]}' 단계입니다.`);
  } else if (profile.dueDate) {
    const week = getPregnancyWeek(profile.dueDate);
    const dday = getDday(profile.dueDate);
    lines.push(`현재 ${week}주차입니다.`);
    lines.push(dday >= 0 ? `출산 예정일까지 ${dday}일 남았습니다.` : `출산 예정일이 ${Math.abs(dday)}일 지났습니다. 곧 만나요!`);

    const dueMonth = new Date(profile.dueDate).getMonth() + 1;
    if (dueMonth >= 6 && dueMonth <= 9) {
      const outer = items.find((i) => i.name === "겉싸개");
      if (!outer) lines.push(`${dueMonth}월 출산 예정이므로 겉싸개(두꺼운 외투형 속싸개)는 구매하지 않아도 됩니다.`);
    }
  }

  const { completed, total, percent } = essentialProgress(items);
  if (total > 0) lines.push(`필수 준비물은 ${percent}% 준비되었습니다. (${completed}/${total})`);

  const recentPurchase = items
    .filter((i) => i.status === "purchased" || i.status === "gifted")
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0];
  if (recentPurchase) {
    lines.push(
      recentPurchase.status === "purchased"
        ? `지난번에 ${recentPurchase.name}을(를) 구매하셨습니다.`
        : `지난번에 ${recentPurchase.name}을(를) 선물 받으셨습니다.`
    );
  }

  return lines;
}

/** 이번 주 추천 구매 목록: 현재 단계에 맞고 아직 미정/고민중인 필수·추천 아이템 */
export function thisWeekRecommendations(profile: Profile, items: ChecklistItem[]): ChecklistItem[] {
  const phase = getCurrentPhase(profile);
  const relevantCatalogIds = new Set(CATALOG.filter((c) => c.phase === phase).map((c) => c.id));
  return items
    .filter((i) => (i.tier === "essential" || i.tier === "recommended"))
    .filter((i) => i.status === "undecided" || i.status === "considering")
    .filter((i) => (i.catalogId ? relevantCatalogIds.has(i.catalogId) || i.tier === "essential" : true))
    .sort((a, b) => (a.tier === "essential" ? -1 : 1) - (b.tier === "essential" ? -1 : 1));
}

export function catalogFor(item: ChecklistItem): CatalogItem | undefined {
  return CATALOG.find((c) => c.id === item.catalogId);
}

/** 오프라인/폴백 상담 응답: Claude API 키가 없을 때도 앱이 완전히 동작하도록 하는 규칙 기반 추천 엔진 */
export function offlineConsultReply(question: string, profile: Profile, items: ChecklistItem[]): string {
  const phase = getCurrentPhase(profile);
  const notStarted = items.filter((i) => i.tier === "essential" && i.status === "undecided");
  const week = profile.dueDate ? getPregnancyWeek(profile.dueDate) : null;

  const intro = week
    ? `${week}주차이시군요. 지금은 '${PHASE_LABEL[phase]}' 단계예요.`
    : `지금은 '${PHASE_LABEL[phase]}' 단계예요.`;

  if (notStarted.length === 0) {
    return `${intro} 필수 준비물은 이미 모두 준비되었거나 진행 중이에요. 지금은 '${TIER_LABEL.recommended}' 등급 항목들을 살펴보며 여유 있게 준비하셔도 좋습니다.`;
  }

  const top = notStarted.slice(0, 3);
  const list = top.map((i) => `- ${i.name} (${STATUS_LABEL[i.status]} → 지금 결정이 필요해요)`).join("\n");

  return [
    `${intro} 걱정하지 마세요, 아직 늦지 않았습니다.`,
    `가장 먼저 챙기시면 좋은 필수 준비물은 다음과 같아요:`,
    list,
    `이 항목들부터 체크리스트에서 상태를 업데이트해보세요. 나머지는 AI가 시기에 맞춰 순서대로 알려드릴게요.`,
  ].join("\n");
}
