"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import { ArtFrame } from "@/components/CategoryArt";
import Icon from "@/components/Icon";
import { buttonClass } from "@/components/ui";
import { DEFAULT_ART } from "@/lib/art";
import { isNavPath, type PostSummary } from "@/lib/assistant/catalog";
import { OPEN_CHAT_EVENT, type OpenChatDetail } from "@/lib/assistant/open-chat";
import type { AssistantMessage } from "@/lib/assistant/tools";
import { CATEGORIES as CATEGORY_INFO, isCategory } from "@/lib/categories";

const STORAGE_KEY = "wsh-alive-assistant-v1";
const MAX_STORED = 30;
const MAX_TOOL_ROUNDS = 4;
const GREETING = "Hi! I'm your WSH Alive guide. Ask me about workouts, nutrition, or anything on the blog.";
const SUGGESTIONS = ["How much protein a day?", "Is heavy lifting safe?", "Morning routine ideas"];

// Runs on the server too (window is undefined there), which is fine: the panel
// starts closed, so stored messages never affect the server-rendered HTML.
function loadStored(): AssistantMessage[] {
  try {
    const raw = typeof window !== "undefined" ? window.sessionStorage.getItem(STORAGE_KEY) : null;
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) return parsed as AssistantMessage[];
  } catch { /* storage blocked or corrupt: start fresh */ }
  return [];
}

// Replies are rendered as plain text; drop the Markdown markers models still add sometimes.
function plain(text: string) {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#+\s+/gm, "").replace(/^\s*[*-]\s+/gm, "• ");
}

// Continue automatically once tool results or approvals are in, but stop a
// model that keeps calling client-side tools in a loop.
function shouldContinue({ messages }: { messages: AssistantMessage[] }) {
  const last = messages.at(-1);
  if (last?.role !== "assistant") return false;
  if (last.parts.filter(p => p.type.startsWith("tool-")).length > MAX_TOOL_ROUNDS) return false;
  return lastAssistantMessageIsCompleteWithToolCalls({ messages }) || lastAssistantMessageIsCompleteWithApprovalResponses({ messages });
}

function errorText(err: Error) {
  // The API answers with { error } JSON; fall back to a generic line for anything else.
  try {
    const parsed = JSON.parse(err.message) as { error?: unknown };
    if (typeof parsed.error === "string") return parsed.error;
  } catch { /* not JSON */ }
  return "Sorry, I'm having trouble connecting right now. Try again in a moment.";
}

function Bubble({ from, children }: { from: "user" | "assistant"; children: React.ReactNode }) {
  return from === "user" ? (
    <div className="max-w-[80%] self-end whitespace-pre-wrap rounded-[18px_18px_4px_18px] bg-forest px-4 py-3 text-[15px] leading-normal text-paper">
      {children}
    </div>
  ) : (
    <div className="max-w-[88%] self-start whitespace-pre-wrap rounded-[18px_18px_18px_4px] border border-line bg-card px-4 py-3.5 text-[15px] leading-[1.55] text-ink">
      {children}
    </div>
  );
}

// Articles the assistant found, as small cards that open the article.
function PostCards({ posts }: { posts: PostSummary[] }) {
  if (!posts.length) return null;
  return (
    <ul className="m-0 flex max-w-[88%] list-none flex-col gap-2 self-start p-0">
      {posts.map(p => {
        const category = isCategory(p.category) ? p.category : null;
        return (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="card flex items-center gap-3 rounded-2xl border border-line bg-paper p-2.5 transition-colors hover:border-moss">
              <ArtFrame art={p.art ?? (category ? DEFAULT_ART[category] : "breath")} className="size-14 shrink-0 rounded-[10px]" />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-clay">
                  {category ? CATEGORY_INFO[category].label : p.category} · {p.readTime}
                </span>
                <span className="ttl font-serif text-[15px] leading-[1.25] text-forest">{p.title}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function AssistantChat() {
  const router = useRouter();
  const [initial] = useState(loadStored);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [failure, setFailure] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const { messages, setMessages, sendMessage, addToolOutput, addToolApprovalResponse, status, stop, clearError } = useChat<AssistantMessage>({
    messages: initial,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    sendAutomaticallyWhen: shouldContinue,
    onError: err => setFailure(errorText(err)),
    onToolCall({ toolCall }) {
      if (toolCall.dynamic || toolCall.toolName !== "navigate_to") return;
      const { path } = toolCall.input;
      if (!isNavPath(path)) {
        addToolOutput({ tool: "navigate_to", toolCallId: toolCall.toolCallId, state: "output-error", errorText: "That page doesn't exist." });
        return;
      }
      router.push(path);
      // No await: awaiting inside onToolCall can deadlock the chat.
      addToolOutput({ tool: "navigate_to", toolCallId: toolCall.toolCallId, output: `Opened ${path === "/" ? "the home page" : path}.` });
    },
  });

  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (busy) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED)));
    } catch { /* storage unavailable: chat still works, just not across reloads */ }
  }, [messages, busy]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, busy, failure]);

  // Other components (the article's "Ask about this") open the panel with an
  // optional draft message; see lib/assistant/open-chat.ts.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const draft = (e as CustomEvent<OpenChatDetail>).detail?.draft;
      if (draft) setInput(draft);
      setOpen(true);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  // Focus moves into the panel on open and back to the launcher on close.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) launcherRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function send(text = input.trim()) {
    if (!text || busy) return;
    setInput("");
    setFailure(null);
    clearError();
    sendMessage({ text });
  }

  function restart() {
    stop();
    setFailure(null);
    clearError();
    setMessages([]);
  }

  const last = messages.at(-1);
  const lastHasText = last?.role === "assistant" && last.parts.some(p => p.type === "text" && p.text.trim());
  const awaitingApproval = messages.some(m => m.parts.some(p => p.type === "tool-subscribe_user" && p.state === "approval-requested"));
  const typing = (status === "submitted" || (status === "streaming" && !lastHasText)) && !awaitingApproval;

  return (
    <>
      {open && (
        <div
          role="dialog" aria-label="Ask WSH"
          className="rise fixed inset-0 z-[60] flex flex-col overflow-hidden bg-paper md:inset-auto md:right-8 md:bottom-7 md:h-[min(680px,calc(100%-56px))] md:w-[420px] md:rounded-[28px] md:border md:border-line md:shadow-panel"
        >
          <div className="on-dark flex items-center gap-3 bg-forest px-5 py-[18px] text-on-dark">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-moss text-sprout" aria-hidden="true">
              <Icon name="leaf" size={20} strokeWidth={1.8} />
            </span>
            <span className="flex min-w-0 flex-auto flex-col">
              <span className="font-serif text-xl leading-tight">Ask WSH</span>
              <span className="text-xs text-on-dark-subtle">The journal&apos;s assistant</span>
            </span>
            {messages.length > 0 && (
              <button type="button" onClick={restart} className="h-11 rounded-full px-3 text-[13px] text-on-dark-nav transition-colors hover:text-on-dark">
                New chat
              </button>
            )}
            <button
              type="button" onClick={() => setOpen(false)} aria-label="Close chat"
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line-dark transition-colors hover:bg-forest-raised"
            >
              <Icon name="close" size={18} strokeWidth={2} />
            </button>
          </div>

          <p className="m-0 bg-warn-bg px-5 py-2.5 text-xs leading-[1.45] text-warn-ink">
            Chats are sent to Google&apos;s Gemini and may be reviewed. Please don&apos;t share health or contact details.{" "}
            <Link href="/privacy#the-assistant" className="underline underline-offset-2">Privacy</Link>
          </p>

          <div role="log" aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5">
            <Bubble from="assistant">{GREETING}</Bubble>

            {messages.map(message => (
              <div key={message.id} className="flex flex-col gap-3">
                {message.parts.map((part, i) => {
                  const key = `${message.id}-${i}`;
                  switch (part.type) {
                    case "text":
                      return part.text.trim()
                        ? <Bubble key={key} from={message.role === "user" ? "user" : "assistant"}>{message.role === "user" ? part.text : plain(part.text)}</Bubble>
                        : null;
                    case "tool-get_posts":
                      return part.state === "output-available" ? <PostCards key={key} posts={part.output} /> : null;
                    case "tool-subscribe_user":
                      if (part.state !== "approval-requested" || part.approval.isAutomatic) return null;
                      return (
                        <div key={key} className="flex flex-col gap-3 rounded-[18px] border border-moss bg-sage-soft p-4">
                          <p className="m-0 text-sm leading-normal text-forest">
                            <strong className="font-semibold">Subscribe to the weekly letter?</strong>{" "}
                            I&apos;ll send a confirmation link to <span className="font-medium">{part.input.email}</span> so {part.input.name} can join. Nothing happens until you approve.
                          </p>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => addToolApprovalResponse({ id: part.approval.id, approved: true })}
                              className={buttonClass("forest", "md", "h-11 flex-1 text-sm")}>Approve</button>
                            <button type="button" onClick={() => addToolApprovalResponse({ id: part.approval.id, approved: false, reason: "The visitor declined." })}
                              className={buttonClass("outline-forest", "md", "h-11 flex-1 text-sm font-medium")}>Not now</button>
                          </div>
                        </div>
                      );
                    default:
                      return null;
                  }
                })}
              </div>
            ))}

            {typing && (
              <div className="flex items-center gap-1 self-start rounded-[18px_18px_18px_4px] border border-line bg-card px-4 py-3.5">
                <span className="sr-only">WSH is typing</span>
                <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:0ms]" aria-hidden="true" />
                <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:150ms]" aria-hidden="true" />
                <span className="size-1.5 animate-bounce rounded-full bg-muted [animation-delay:300ms]" aria-hidden="true" />
              </div>
            )}
            {failure && <Bubble from="assistant">{failure}</Bubble>}
            <div ref={bottomRef} />
          </div>

          {messages.length === 0 && (
            <ul className="m-0 flex list-none gap-2 overflow-x-auto px-5 pt-3 pb-0.5" aria-label="Suggested questions">
              {SUGGESTIONS.map(text => (
                <li key={text} className="shrink-0">
                  <button
                    type="button" onClick={() => send(text)} disabled={busy}
                    className="h-9 whitespace-nowrap rounded-full border border-line bg-paper px-3.5 text-[13px] font-medium text-forest transition-colors hover:bg-sage-soft disabled:opacity-50"
                  >
                    {text}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form className="flex items-center gap-2.5 px-5 pt-3 pb-5" onSubmit={e => { e.preventDefault(); send(); }}>
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <input
              id="chat-input" ref={inputRef} value={input} onChange={e => setInput(e.target.value)} maxLength={2000}
              placeholder="Ask about any article…" autoComplete="off"
              className="h-12 min-w-0 flex-auto rounded-full border border-line bg-card px-[18px] text-[15px] text-ink outline-none transition-colors placeholder:text-placeholder focus:border-moss"
            />
            <button
              type="submit" disabled={!input.trim() || busy || awaitingApproval} aria-label="Send message"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-forest text-sprout transition-opacity disabled:opacity-40"
            >
              <Icon name="arrow" size={20} strokeWidth={2} />
            </button>
          </form>
        </div>
      )}

      {!open && (
        <button
          ref={launcherRef} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
          className="pill on-dark fixed right-5 bottom-5 z-50 inline-flex h-12 items-center gap-2.5 rounded-full border border-line-dark bg-forest-raised px-5 text-[15px] font-semibold text-on-dark shadow-pill md:right-8 md:bottom-7"
        >
          <Icon name="leaf" size={18} strokeWidth={1.8} className="text-sprout" />
          Ask WSH
        </button>
      )}
    </>
  );
}
