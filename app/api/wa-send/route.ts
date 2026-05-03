import { NextRequest, NextResponse } from "next/server";
import { sendMessage } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  const { messages } = await req.json() as {
    messages: { phone: string; text: string }[];
  };

  const results = await Promise.allSettled(
    messages.map(({ phone, text }) => sendMessage(phone, text))
  );

  const errors = results
    .filter((r): r is PromiseRejectedResult => r.status === "rejected")
    .map((r) => r.reason?.message ?? "Erro desconhecido");

  if (errors.length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
