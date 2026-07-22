import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { offlineConsultReply } from "@/lib/ai";
import { ChecklistItem, Profile } from "@/lib/types";

export const runtime = "nodejs";

interface ConsultRequestBody {
  question: string;
  profile: Profile;
  items: ChecklistItem[];
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ConsultRequestBody;
  const { question, profile, items } = body;

  if (!question?.trim() || !profile) {
    return NextResponse.json({ error: "question and profile are required" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ reply: offlineConsultReply(question, profile, items), source: "offline" });
  }

  try {
    const anthropic = new Anthropic({ apiKey });
    const essentials = items.filter((i) => i.tier === "essential");
    const pending = essentials.filter((i) => i.status === "undecided" || i.status === "considering").map((i) => i.name);

    const system = [
      "당신은 대한민국 최고의 산부인과 전문의, 소아과 전문의, 산후조리 전문가를 겸한 'AI 출산 준비 비서'입니다.",
      "사용자의 임신/출산 상태를 기억하고 있는 것처럼 답하고, 지금 가장 중요한 준비물부터 구체적으로 추천하세요.",
      "답변은 한국어로, 공감 어린 어조로, 3~6문장 내외로 간결하게 작성하세요.",
      `사용자 정보: 이름 ${profile.displayName}, 출산예정일 ${profile.dueDate ?? "미정"}, 첫째/둘째: ${profile.parity}, 수유계획: ${profile.feedingPlan}.`,
      `아직 결정하지 않은 필수 준비물: ${pending.length > 0 ? pending.join(", ") : "없음"}.`,
    ].join("\n");

    const message = await anthropic.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 500,
      system,
      messages: [{ role: "user", content: question }],
    });

    const reply = message.content.find((c) => c.type === "text")?.text ?? offlineConsultReply(question, profile, items);
    return NextResponse.json({ reply, source: "claude" });
  } catch {
    return NextResponse.json({ reply: offlineConsultReply(question, profile, items), source: "offline" });
  }
}
