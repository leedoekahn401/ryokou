export const OPEN_CHAT_EVENT = "ryokou:open-chat";

export type OpenChatDetail = { message?: string };

/** Opens the chatbot popup, optionally sending `message` as the first user message. */
export function openChat(message?: string) {
  window.dispatchEvent(
    new CustomEvent<OpenChatDetail>(OPEN_CHAT_EVENT, { detail: { message } })
  );
}
