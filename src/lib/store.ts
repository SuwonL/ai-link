"use client";

import { useSyncExternalStore } from "react";
import {
  AppState,
  ChecklistItem,
  ChecklistStatus,
  FamilyRole,
  Household,
  HouseholdMember,
  MemoryKind,
  Preferences,
  Profile,
} from "./types";
import { CATALOG } from "./catalog";
import { STATUS_LABEL, ROLE_LABEL } from "./labels";

/**
 * Client-side persistence layer ("AI Memory").
 *
 * This is the demo/offline data layer: everything lives in localStorage so the
 * app works standalone (PWA, offline-capable) without a live backend. The
 * shape mirrors supabase/schema.sql exactly — swapping this module for a
 * Supabase-backed implementation (see src/lib/supabase/) is a drop-in change
 * for multi-device production use; nothing above this layer needs to change.
 *
 * Two localStorage namespaces:
 *  - `ai-link:session`     — "who am I, which household am I in" (per browser)
 *  - `ai-link:households`  — the shared household registry, keyed by invite
 *                            code, so a family sharing an invite code+link on
 *                            the same device (or once wired to Supabase, any
 *                            device) sees the same checklist and activity feed.
 */

const SESSION_KEY = "ai-link:session";
const HOUSEHOLDS_KEY = "ai-link:households";

interface Session {
  profile: Profile | null;
  preferences: Preferences;
  householdId: string | null;
  currentMemberId: string | null;
}

type HouseholdRecord = Household & {
  items: ChecklistItem[];
  memory: { id: string; kind: MemoryKind; content: string; actorName: string | null; createdAt: string }[];
};

const defaultPreferences: Preferences = {
  brandPreference: [],
  budgetKrw: null,
  prefersUsed: false,
  parentingStyle: "",
  purchasePattern: "",
};

function uid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function inviteCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function isBrowser() {
  return typeof window !== "undefined";
}

function readSession(): Session {
  if (!isBrowser()) return { profile: null, preferences: defaultPreferences, householdId: null, currentMemberId: null };
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return { profile: null, preferences: defaultPreferences, householdId: null, currentMemberId: null };
    const parsed = JSON.parse(raw) as Session;
    return { ...{ profile: null, preferences: defaultPreferences, householdId: null, currentMemberId: null }, ...parsed };
  } catch {
    return { profile: null, preferences: defaultPreferences, householdId: null, currentMemberId: null };
  }
}

function writeSession(session: Session) {
  if (!isBrowser()) return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function readHouseholds(): Record<string, HouseholdRecord> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(HOUSEHOLDS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, HouseholdRecord>) : {};
  } catch {
    return {};
  }
}

function writeHouseholds(map: Record<string, HouseholdRecord>) {
  if (!isBrowser()) return;
  window.localStorage.setItem(HOUSEHOLDS_KEY, JSON.stringify(map));
}

function seedItemsFor(): ChecklistItem[] {
  const now = new Date().toISOString();
  return CATALOG.map((c) => ({
    id: uid(),
    catalogId: c.id,
    name: c.name,
    category: c.category,
    tier: c.tier,
    status: "undecided" as ChecklistStatus,
    quantity: 1,
    memo: "",
    purchaseDate: null,
    price: null,
    brand: "",
    isGift: false,
    updatedBy: null,
    updatedByName: null,
    createdAt: now,
    updatedAt: now,
  }));
}

type Listener = () => void;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let snapshot: AppState = computeSnapshot();

function computeSnapshot(): AppState {
  const session = readSession();
  const households = readHouseholds();
  const household = session.householdId ? households[session.householdId] : null;
  return {
    profile: session.profile,
    preferences: session.preferences,
    household: household
      ? { id: household.id, name: household.name, ownerId: household.ownerId, inviteCode: household.inviteCode, members: household.members, createdAt: household.createdAt }
      : null,
    currentMemberId: session.currentMemberId,
    items: household?.items ?? [],
    memory: household?.memory.slice().reverse() ?? [],
  };
}

function refresh() {
  snapshot = computeSnapshot();
  emit();
}

function currentActorName(): string | null {
  const session = readSession();
  const households = readHouseholds();
  const household = session.householdId ? households[session.householdId] : null;
  const member = household?.members.find((m) => m.id === session.currentMemberId);
  return member ? `${ROLE_LABEL[member.role]}(${member.displayName})` : session.profile?.displayName ?? null;
}

function pushMemory(householdId: string, kind: MemoryKind, content: string) {
  const households = readHouseholds();
  const h = households[householdId];
  if (!h) return;
  h.memory.push({ id: uid(), kind, content, actorName: currentActorName(), createdAt: new Date().toISOString() });
  writeHouseholds(households);
}

export const store = {
  getSnapshot(): AppState {
    return snapshot;
  },

  subscribe,

  /** 온보딩: 프로필 생성 + 본인 소유 가구(household) 자동 생성 */
  createProfile(input: Omit<Profile, "id" | "createdAt" | "updatedAt">) {
    const now = new Date().toISOString();
    const profile: Profile = { ...input, id: uid(), createdAt: now, updatedAt: now };
    const memberId = uid();
    const household: HouseholdRecord = {
      id: uid(),
      name: `${profile.displayName}님의 가족`,
      ownerId: profile.id,
      inviteCode: inviteCode(),
      createdAt: now,
      members: [{ id: memberId, userId: profile.id, role: "mother", displayName: profile.displayName, joinedAt: now }],
      items: seedItemsFor(),
      memory: [],
    };

    const households = readHouseholds();
    households[household.id] = household;
    writeHouseholds(households);
    writeSession({ profile, preferences: defaultPreferences, householdId: household.id, currentMemberId: memberId });
    refresh();
    pushMemory(household.id, "progress", `${profile.displayName}님이 AI Link를 시작했습니다. 출산 예정일은 ${profile.dueDate ?? "미정"}입니다.`);
    refresh();
  },

  updateProfile(patch: Partial<Profile>) {
    const session = readSession();
    if (!session.profile) return;
    session.profile = { ...session.profile, ...patch, updatedAt: new Date().toISOString() };
    writeSession(session);
    refresh();
  },

  updatePreferences(patch: Partial<Preferences>) {
    const session = readSession();
    session.preferences = { ...session.preferences, ...patch };
    writeSession(session);
    refresh();
  },

  markBabyBorn(birthDate: string) {
    this.updateProfile({ babyBirthDate: birthDate });
    const session = readSession();
    if (session.householdId) pushMemory(session.householdId, "progress", `아기가 태어났습니다! (${birthDate}) 이제 산후조리 단계 체크리스트로 전환됩니다.`);
    refresh();
  },

  regenerateInviteCode() {
    const session = readSession();
    if (!session.householdId) return;
    const households = readHouseholds();
    const h = households[session.householdId];
    if (!h) return;
    h.inviteCode = inviteCode();
    writeHouseholds(households);
    refresh();
  },

  /** 가족 공유: 초대 코드로 참여 */
  joinHousehold(code: string, displayName: string, role: FamilyRole): { ok: true } | { ok: false; error: string } {
    const households = readHouseholds();
    const household = Object.values(households).find((h) => h.inviteCode.toUpperCase() === code.trim().toUpperCase());
    if (!household) return { ok: false, error: "초대 코드를 찾을 수 없습니다. 코드를 다시 확인해주세요." };

    const memberId = uid();
    const userId = uid();
    household.members.push({ id: memberId, userId, role, displayName, joinedAt: new Date().toISOString() });
    writeHouseholds(households);

    const now = new Date().toISOString();
    const lightweightProfile: Profile = {
      id: userId,
      displayName,
      dueDate: null,
      babyBirthDate: null,
      deliveryMethod: "undecided",
      parity: "first",
      plurality: "singleton",
      babyGender: "unknown",
      feedingPlan: "undecided",
      region: "",
      createdAt: now,
      updatedAt: now,
    };
    writeSession({ profile: lightweightProfile, preferences: defaultPreferences, householdId: household.id, currentMemberId: memberId });
    pushMemory(household.id, "activity", `${ROLE_LABEL[role]}(${displayName})님이 가족 공유에 참여했습니다.`);
    refresh();
    return { ok: true };
  },

  addChecklistItem(input: { name: string; category: string; memo?: string }) {
    const session = readSession();
    if (!session.householdId) return;
    const households = readHouseholds();
    const h = households[session.householdId];
    if (!h) return;
    const now = new Date().toISOString();
    h.items.push({
      id: uid(),
      catalogId: null,
      name: input.name,
      category: input.category,
      tier: "optional",
      status: "undecided",
      quantity: 1,
      memo: input.memo ?? "",
      purchaseDate: null,
      price: null,
      brand: "",
      isGift: false,
      updatedBy: session.currentMemberId,
      updatedByName: currentActorName(),
      createdAt: now,
      updatedAt: now,
    });
    writeHouseholds(households);
    refresh();
  },

  updateChecklistItem(id: string, patch: Partial<ChecklistItem>) {
    const session = readSession();
    if (!session.householdId) return;
    const households = readHouseholds();
    const h = households[session.householdId];
    if (!h) return;
    const idx = h.items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const before = h.items[idx];
    const updated: ChecklistItem = {
      ...before,
      ...patch,
      updatedBy: session.currentMemberId,
      updatedByName: currentActorName(),
      updatedAt: new Date().toISOString(),
    };
    h.items[idx] = updated;
    writeHouseholds(households);

    if (patch.status && patch.status !== before.status) {
      const actor = currentActorName() ?? "누군가";
      h.memory.push({
        id: uid(),
        kind: "activity",
        content: `${actor}${actor.endsWith(")") ? "" : "님"}이 '${updated.name}'을(를) ${STATUS_LABEL[patch.status]} 상태로 변경했습니다.`,
        actorName: actor,
        createdAt: new Date().toISOString(),
      });
      writeHouseholds(households);
    }
    refresh();
  },

  logMemory(kind: MemoryKind, content: string) {
    const session = readSession();
    if (!session.householdId) return;
    pushMemory(session.householdId, kind, content);
    refresh();
  },

  signOut() {
    if (!isBrowser()) return;
    window.localStorage.removeItem(SESSION_KEY);
    refresh();
  },
};

export function useAppData(): AppState {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
