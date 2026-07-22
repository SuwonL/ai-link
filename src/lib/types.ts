// Shared domain types for AI Link — mirrors supabase/schema.sql

export type DeliveryMethod = "natural" | "csection" | "undecided";
export type Parity = "first" | "second_plus";
export type Plurality = "singleton" | "multiple";
export type BabyGender = "boy" | "girl" | "unknown";
export type FeedingPlan = "breastfeeding" | "formula" | "mixed" | "undecided";

export interface Profile {
  id: string;
  displayName: string;
  dueDate: string | null; // ISO date
  babyBirthDate: string | null; // ISO date, set once the baby is born
  deliveryMethod: DeliveryMethod;
  parity: Parity;
  plurality: Plurality;
  babyGender: BabyGender;
  feedingPlan: FeedingPlan;
  region: string;
  createdAt: string;
  updatedAt: string;
}

export interface Preferences {
  brandPreference: string[];
  budgetKrw: number | null;
  prefersUsed: boolean;
  parentingStyle: string;
  purchasePattern: string;
}

export type FamilyRole = "mother" | "father" | "grandparent" | "family";

export interface HouseholdMember {
  id: string;
  userId: string;
  role: FamilyRole;
  displayName: string;
  joinedAt: string;
}

export interface Household {
  id: string;
  name: string;
  ownerId: string;
  inviteCode: string;
  members: HouseholdMember[];
  createdAt: string;
}

export type ChecklistTier = "essential" | "recommended" | "optional" | "not_recommended";

export type ChecklistStatus =
  | "purchased"
  | "gifted"
  | "planned"
  | "considering"
  | "renting"
  | "provided_by_postpartum_center"
  | "not_needed"
  | "buy_later"
  | "undecided";

export type BuyRecommendation = "new" | "used" | "either" | "rent" | "skip";

export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  phase: PregnancyPhase;
  tier: ChecklistTier;
  recommendedTiming: string;
  recommendedQty: string;
  avgPriceNew: number | null;
  avgPriceUsed: number | null;
  buyRecommendation: BuyRecommendation;
  satisfactionRate: number;
  recommendRate: number;
  avgUsagePeriod: string;
  aiOpinion: string;
}

export interface ChecklistItem {
  id: string;
  catalogId: string | null;
  name: string;
  category: string;
  tier: ChecklistTier;
  status: ChecklistStatus;
  quantity: number;
  memo: string;
  purchaseDate: string | null;
  price: number | null;
  brand: string;
  isGift: boolean;
  updatedBy: string | null; // member id
  updatedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PregnancyPhase =
  | "early_pregnancy"
  | "preparation"
  | "hospital_bag"
  | "postpartum"
  | "newborn_care"
  | "vaccination"
  | "100days"
  | "weaning_food"
  | "first_birthday";

export type MemoryKind = "recommendation" | "conversation" | "purchase" | "progress" | "activity";

export interface MemoryLogEntry {
  id: string;
  kind: MemoryKind;
  content: string;
  actorName: string | null;
  createdAt: string;
}

export interface AppState {
  profile: Profile | null;
  preferences: Preferences;
  household: Household | null;
  currentMemberId: string | null;
  items: ChecklistItem[];
  memory: MemoryLogEntry[];
}
