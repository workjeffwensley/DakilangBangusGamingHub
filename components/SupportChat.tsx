"use client";

import { useEffect, useRef, useState } from "react";
import { readJson } from "@/lib/http";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const WELCOME: Message = {
  role: "assistant",
  content:
    "Kumusta! I'm **Bangus Bot**, your support fish.\n\nAsk me about prices, rank rules, GCash / QR Ph payment, or your Order ID. Try: *\"How much from Epic 0 to Mythic 10?\"*",
};

const QUICK = [
  "How much from Epic 0 to Mythic 10?",
  "What is Hero Spam?",
  "How do I pay with QR Ph?",
  "How do I send my Order ID?",
];

function FishLogo({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="shrink-0"
    >
      <ellipse cx="14" cy="18" rx="11" ry="7.5" fill="#EEF6FF" stroke="#0b1a33" strokeWidth="1.8" />
      <path d="M24 18 L31 12.5 L31 23.5 Z" fill="#2EE6A6" stroke="#0b1a33" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 11.5 L13 6 L16.5 11.5 Z" fill="#FF4D6D" stroke="#0b1a33" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="8" cy="16" r="2.3" fill="#0b1a33" />
      <circle cx="8.8" cy="15.3" r="0.8" fill="#fff" />
      <path d="M12 22 Q15 24.4 18 22" stroke="#FF4D6D" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="3.6" cy="19" r="1.5" fill="#FFD166" />
    </svg>
  );
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-extrabold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} className="italic opacity-90">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-white/15 px-1 py-0.5 font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function Bubble({ message }: { message: Message }) {
  const mine = message.role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      {!mine && (
        <span className="mr-1.5 mt-1 grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full border border-white/25 bg-white/10">
          <FishLogo size={20} />
        </span>
      )}
      <div
        className={`chat-bubble max-w-[84%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-[13px] leading-snug ${
          mine
            ? "rounded-br-md border border-white/25 bg-xmas-red text-white"
            : "rounded-bl-md border border-white/15 bg-[#16304f] text-white"
        }`}
      >
        {message.content.split("\n").map((line, i) => (
          <span key={i} className="block">
            {renderInline(line)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [launcherTouched, setLauncherTouched] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setTeaser(true), 2600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing, open]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || typing) return;

    const next: Message[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setTyping(true);
    setTeaser(false);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-8) }),
      });
      const result = await readJson<{ reply?: string; error?: string }>(res);
      const data = result.ok ? result.data : { reply: result.error };
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            data.reply ||
            "Sorry, I couldn't answer that. Please message @dakilangbangus on TikTok.",
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please try again, or message **@dakilangbangus** on TikTok.",
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
        {teaser && !open && !launcherTouched && (
          <button
            type="button"
            onClick={() => {
              setLauncherTouched(true);
              setOpen(true);
            }}
            className="animate-bobble rounded-2xl rounded-br-sm border border-white/25 bg-[#0b1a33]/90 px-3 py-2 text-left text-xs font-extrabold text-white shadow-xl backdrop-blur"
          >
            Need assistance?
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setTeaser(false);
            setLauncherTouched(true);
          }}
          aria-label={open ? "Close support chat" : "Open support chat"}
          aria-expanded={open}
          className="group relative flex items-center gap-2 rounded-full border border-white/30 bg-gradient-to-br from-xmas-green/90 to-xmas-blue/80 py-2 pl-2 pr-4 text-[#04101f] shadow-[0_16px_40px_-16px_rgba(46,230,166,0.9)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        >
          <span className="pointer-events-none absolute -inset-1 animate-pulseRing rounded-full border border-xmas-green/50" />
          <span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-[#0b1a33] sm:h-10 sm:w-10">
            <span className="animate-wiggle">
              <FishLogo size={26} />
            </span>
          </span>
          <span className="font-display text-sm font-extrabold leading-tight text-white sm:text-base">
            {open ? "Close" : "Need assistance?"}
          </span>
        </button>
      </div>

      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Bangus Bot support chat"
          className="fixed bottom-24 right-3 z-50 flex h-[min(78vh,560px)] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border-2 border-white/25 bg-[#0b1a33] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9)] sm:bottom-28 sm:right-5"
        >
          <div className="relative flex shrink-0 items-center gap-2 border-b border-white/15 bg-[#123659] px-3 py-2.5">
            <span className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-white/25 bg-[#0b1a33]">
              <FishLogo size={24} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold leading-tight text-white">
                Bangus Bot
              </p>
              <p className="flex items-center gap-1 text-[10px] font-bold text-[#9CF5D2]">
                <span className="h-1.5 w-1.5 animate-twinkle rounded-full bg-xmas-green" />
                Online · knows all site prices
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/20 text-white/70 hover:bg-white/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="scroll-xmas flex-1 space-y-2.5 overflow-y-auto px-3 py-3"
          >
            {messages.map((message, i) => (
              <Bubble key={i} message={message} />
            ))}

            {typing && (
              <div className="flex items-center gap-1.5 pl-9 text-white/70">
                <span className="h-2 w-2 animate-bobble rounded-full bg-xmas-green" />
                <span
                  className="h-2 w-2 animate-bobble rounded-full bg-xmas-green"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="h-2 w-2 animate-bobble rounded-full bg-xmas-green"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
            )}

            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="flex items-center gap-1 rounded-full border border-xmas-blue/50 bg-xmas-blue/25 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-xmas-blue/40"
                  >
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex shrink-0 items-center gap-1.5 border-t border-white/15 bg-[#0e2745] px-2 py-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about prices, ranks, payment…"
              aria-label="Your question"
              className="min-w-0 flex-1 rounded-xl border border-white/25 bg-[#071426] px-3 py-2 text-sm font-semibold text-white outline-none placeholder:text-white/60 focus:border-xmas-green"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Send message"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/25 bg-gradient-to-br from-xmas-red/90 to-xmas-red-dark/90 text-white transition hover:brightness-110 disabled:opacity-40"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
