// Lets any component open the assistant panel without sharing React state
// with it: dispatch a window event that AssistantChat listens for. `draft`
// pre-fills the message box; nothing is sent until the visitor presses send.

export const OPEN_CHAT_EVENT = "wsh:open-chat";

export type OpenChatDetail = { draft?: string };

export function openChat(draft?: string) {
  window.dispatchEvent(new CustomEvent<OpenChatDetail>(OPEN_CHAT_EVENT, { detail: { draft } }));
}
