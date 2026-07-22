"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/store";

export default function RootPage() {
  const { profile } = useAppData();
  const router = useRouter();

  useEffect(() => {
    router.replace(profile ? "/dashboard" : "/onboarding");
  }, [profile, router]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="text-4xl">👶</div>
      <p className="text-sm text-neutral-500">AI Link를 불러오는 중...</p>
    </div>
  );
}
