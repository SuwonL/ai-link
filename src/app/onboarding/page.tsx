"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { store } from "@/lib/store";
import { BabyGender, DeliveryMethod, FeedingPlan, Parity, Plurality } from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("undecided");
  const [parity, setParity] = useState<Parity>("first");
  const [plurality, setPlurality] = useState<Plurality>("singleton");
  const [babyGender, setBabyGender] = useState<BabyGender>("unknown");
  const [feedingPlan, setFeedingPlan] = useState<FeedingPlan>("undecided");
  const [region, setRegion] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    store.createProfile({
      displayName: name.trim(),
      dueDate: dueDate || null,
      babyBirthDate: null,
      deliveryMethod,
      parity,
      plurality,
      babyGender,
      feedingPlan,
      region,
    });
    router.push("/dashboard");
  }

  return (
    <div className="flex flex-1 flex-col px-5 py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-brand-500">AI Link</p>
        <h1 className="mt-1 text-2xl font-bold">반가워요! 몇 가지만 알려주시면{"\n"}AI가 준비를 대신 기억할게요.</h1>
        <p className="mt-2 text-sm text-neutral-500">10초면 충분해요. 나중에 언제든 수정할 수 있어요.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
        <Field label="이름 / 태명" required>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 김민지"
            required
          />
        </Field>

        <Field label="출산 예정일">
          <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>

        <Field label="출산 방식">
          <Segmented
            value={deliveryMethod}
            onChange={(v) => setDeliveryMethod(v as DeliveryMethod)}
            options={[
              { value: "natural", label: "자연분만" },
              { value: "csection", label: "제왕절개" },
              { value: "undecided", label: "미정" },
            ]}
          />
        </Field>

        <Field label="첫째 / 둘째 이상">
          <Segmented
            value={parity}
            onChange={(v) => setParity(v as Parity)}
            options={[
              { value: "first", label: "첫째" },
              { value: "second_plus", label: "둘째 이상" },
            ]}
          />
        </Field>

        <Field label="단태아 / 다태아">
          <Segmented
            value={plurality}
            onChange={(v) => setPlurality(v as Plurality)}
            options={[
              { value: "singleton", label: "단태아" },
              { value: "multiple", label: "다태아" },
            ]}
          />
        </Field>

        <Field label="성별">
          <Segmented
            value={babyGender}
            onChange={(v) => setBabyGender(v as BabyGender)}
            options={[
              { value: "boy", label: "남아" },
              { value: "girl", label: "여아" },
              { value: "unknown", label: "아직 몰라요" },
            ]}
          />
        </Field>

        <Field label="수유 계획">
          <Segmented
            value={feedingPlan}
            onChange={(v) => setFeedingPlan(v as FeedingPlan)}
            options={[
              { value: "breastfeeding", label: "모유" },
              { value: "formula", label: "분유" },
              { value: "mixed", label: "혼합" },
              { value: "undecided", label: "미정" },
            ]}
          />
        </Field>

        <Field label="거주 지역">
          <input className="input" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="예: 서울시 강남구" />
        </Field>

        <button type="submit" className="btn-primary mt-4 w-full py-3 text-base">
          시작하기
        </button>
      </form>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
        {label} {required && <span className="text-brand-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          type="button"
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
            value === opt.value
              ? "border-brand-500 bg-brand-500 text-white"
              : "border-neutral-300 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
