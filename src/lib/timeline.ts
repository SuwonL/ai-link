import { PregnancyPhase, Profile } from "./types";

const DAY_MS = 1000 * 60 * 60 * 24;

function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

/** 출산 예정일까지 남은 일수 (음수면 예정일이 지남) */
export function getDday(dueDate: string, today: Date = new Date()): number {
  return daysBetween(startOfDay(today), startOfDay(new Date(dueDate)));
}

/** 임신 주수: 만삭(40주)을 기준으로 예정일에서 역산 */
export function getPregnancyWeek(dueDate: string, today: Date = new Date()): number {
  const daysUntilDue = getDday(dueDate, today);
  const week = 40 - Math.ceil(daysUntilDue / 7);
  return Math.min(42, Math.max(1, week));
}

/** 아기 생후 일수 (출생일 기준) */
export function getBabyAgeDays(birthDate: string, today: Date = new Date()): number {
  return Math.max(0, daysBetween(startOfDay(new Date(birthDate)), startOfDay(today)));
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export const PHASE_LABEL: Record<PregnancyPhase, string> = {
  early_pregnancy: "임신 초기",
  preparation: "준비물 추천",
  hospital_bag: "입원 가방 준비",
  postpartum: "산후조리",
  newborn_care: "신생아 관리",
  vaccination: "예방접종",
  "100days": "100일 준비",
  weaning_food: "이유식 준비",
  first_birthday: "돌 준비",
};

export const PHASE_ORDER: PregnancyPhase[] = [
  "early_pregnancy",
  "preparation",
  "hospital_bag",
  "postpartum",
  "newborn_care",
  "vaccination",
  "100days",
  "weaning_food",
  "first_birthday",
];

/** 사용자의 현재 상태(임신 주수 또는 아기 생후일)에 따라 AI가 자동으로 현재 단계를 판단한다. */
export function getCurrentPhase(profile: Pick<Profile, "dueDate" | "babyBirthDate">, today: Date = new Date()): PregnancyPhase {
  if (profile.babyBirthDate) {
    const ageDays = getBabyAgeDays(profile.babyBirthDate, today);
    if (ageDays <= 14) return "postpartum";
    if (ageDays <= 60) return "newborn_care";
    if (ageDays <= 100) return "vaccination";
    if (ageDays <= 180) return "100days";
    if (ageDays <= 300) return "weaning_food";
    return "first_birthday";
  }

  if (!profile.dueDate) return "early_pregnancy";
  const week = getPregnancyWeek(profile.dueDate, today);
  if (week < 20) return "early_pregnancy";
  if (week < 32) return "preparation";
  return "hospital_bag";
}

export function formatKrw(amount: number | null): string {
  if (amount === null) return "-";
  return `${amount.toLocaleString("ko-KR")}원`;
}
