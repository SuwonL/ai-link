import { ChecklistStatus, FamilyRole } from "./types";

export const STATUS_LABEL: Record<ChecklistStatus, string> = {
  purchased: "구매 완료",
  gifted: "선물 받음",
  planned: "구매 예정",
  considering: "고민 중",
  renting: "대여 예정",
  provided_by_postpartum_center: "조리원 사용 예정",
  not_needed: "필요 없음",
  buy_later: "나중에 구매",
  undecided: "미정",
};

export const STATUS_OPTIONS: ChecklistStatus[] = [
  "undecided",
  "considering",
  "planned",
  "purchased",
  "gifted",
  "renting",
  "provided_by_postpartum_center",
  "buy_later",
  "not_needed",
];

export const STATUS_DONE: ChecklistStatus[] = ["purchased", "gifted", "renting", "provided_by_postpartum_center"];

export const ROLE_LABEL: Record<FamilyRole, string> = {
  mother: "산모 본인",
  father: "남편",
  grandparent: "조부모",
  family: "가족",
};
