"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Icon from "@/components/Icon";
import { OPEN_CHAT_EVENT, type OpenChatDetail } from "@/lib/assistant/open-chat";

// The "Ask WSH" launcher, on every page. The panel (and with it the AI SDK) is
// a separate chunk, fetched when the visitor first opens the chat; hovering or
// focusing the launcher starts that fetch a moment early.
const loadPanel = () => import("@/components/ChatPanel");
const ChatPanel = dynamic(loadPanel, { ssr: false });

export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState<{ text: string } | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const show = useCallback((text?: string) => {
    if (text) setDraft({ text });
    setLoaded(true);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  // Other components (the article's "Ask about this") open the panel with an
  // optional draft message; see lib/assistant/open-chat.ts.
  useEffect(() => {
    const onOpen = (e: Event) => show((e as CustomEvent<OpenChatDetail>).detail?.draft);
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, [show]);

  // Focus goes back to the launcher when the panel closes (the panel focuses
  // its own input on open). The ref skips the first render.
  useEffect(() => {
    if (open) wasOpen.current = true;
    else if (wasOpen.current) launcherRef.current?.focus();
  }, [open]);

  return (
    <>
      {loaded && <ChatPanel open={open} draft={draft} onClose={close} />}
      {!open && (
        <button
          ref={launcherRef} type="button" onClick={() => show()} aria-haspopup="dialog"
          onPointerEnter={loadPanel} onFocus={loadPanel}
          className="pill on-dark fixed right-5 bottom-5 z-50 inline-flex h-12 items-center gap-2.5 rounded-full border border-line-dark bg-forest-raised px-5 text-[15px] font-semibold text-on-dark shadow-pill md:right-8 md:bottom-7"
        >
          <Icon name="leaf" size={18} strokeWidth={1.8} className="text-sprout" />
          Ask WSH
        </button>
      )}
    </>
  );
}
