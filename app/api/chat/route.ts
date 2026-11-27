import { NextResponse } from "next/server";
import { askOpenAI, localAnswer, type ChatMessage } from "@/lib/assistant";

export const runtime = "nodejs";

type Body = { messages?: unknown };

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages: ChatMessage[] = Array.isArray(body.messages)
    ? (body.messages as ChatMessage[])
      .filter(
        (m) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string",
      )
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }))
    : [];

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser) {
    return NextResponse.json({ error: "No question provided." }, { status: 400 });
  }

  const fromModel = await askOpenAI(messages);
  const reply = fromModel ?? localAnswer(lastUser.content);

  return NextResponse.json({ reply, model: fromModel ? "openai" : "site-knowledge" });
}
