"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppData } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import BottomNav from "@/components/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile } = useAppData();
  const mounted = useMounted();
  const router = useRouter();

  useEffect(() => {
    if (mounted && profile === null) router.replace("/onboarding");
  }, [mounted, profile, router]);

  if (!mounted || !profile) return null;

  return (
    <div className="flex flex-1 flex-col pb-16">
      <div className="flex-1">{children}</div>
      <BottomNav />
    </div>
  );
}
