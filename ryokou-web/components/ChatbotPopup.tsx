"use client";

import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  CloseOutlined,
  MessageOutlined,
  SendOutlined,
} from "@ant-design/icons";
import { useTranslations } from "next-intl";
import ChatbotMessageList from "@/components/ChatbotMessageList";
import { OPEN_CHAT_EVENT, type OpenChatDetail } from "@/lib/chat-events";
import { CHAT_QUICK_REPLIES } from "@/lib/message-data";
import {
  buildInitialMessages,
  type ChatMessage,
  formatCurrentTime,
  getChatbotReply,
} from "@/service/chatbotService";

export default function ChatbotPopup() {
  const t = useTranslations("Chatbot");
  const tProduct = useTranslations("ProductList");

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages((key) => t(key))
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const msgIdRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const time = formatCurrentTime();
    msgIdRef.current += 1;
    const userMsg: ChatMessage = {
      id: `user-${msgIdRef.current}`,
      sender: "user",
      text: trimmed,
      time,
    };

    msgIdRef.current += 1;
    const botMsg: ChatMessage = {
      id: `bot-${msgIdRef.current}`,
      sender: "bot",
      text: getChatbotReply(trimmed, {
        inStock: tProduct("inStock"),
        outOfStock: tProduct("outOfStock"),
        replyProducts: t("replyProducts"),
        replyContact: t("replyContact"),
        replyOrder: t("replyOrder"),
        replyFallback: t("replyFallback"),
      }),
      time,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleOpenChat = useEffectEvent((e: Event) => {
    const { message } = (e as CustomEvent<OpenChatDetail>).detail ?? {};
    setIsOpen(true);
    if (message?.trim()) sendMessage(message);
  });

  useEffect(() => {
    window.addEventListener(OPEN_CHAT_EVENT, handleOpenChat);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, handleOpenChat);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const quickReplies = CHAT_QUICK_REPLIES.map((key) => t(key));

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label={t("title")}
          className="flex h-[460px] max-h-[calc(100vh-7rem)] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[navy] px-4 py-3 text-white">
            <h2 className="m-0 text-sm font-semibold text-white">
              {t("title")}
            </h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={t("closeLabel")}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-white hover:bg-white/15"
            >
              <CloseOutlined className="text-sm" />
            </button>
          </div>

          {/* Messages */}
          <ChatbotMessageList messages={messages} />

          {/* Quick replies */}
          <div className="flex flex-wrap gap-1.5 border-t border-gray-100 bg-white px-3 py-2">
            {quickReplies.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => sendMessage(label)}
                className="cursor-pointer rounded-full border border-[navy]/30 bg-white px-2.5 py-1 text-xs text-[navy] hover:bg-[navy] hover:text-white"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-gray-200 bg-white px-3 py-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("placeholder")}
              className="min-w-0 flex-1 rounded-full border border-gray-300 bg-gray-50 px-3.5 py-2 text-sm text-gray-800 outline-none focus:border-[navy] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label={t("send")}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[navy] text-white hover:bg-[#000099] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SendOutlined className="text-sm" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? t("closeLabel") : t("openLabel")}
        aria-expanded={isOpen}
        className="flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border-0 bg-[navy] text-white shadow-md hover:bg-[#000099]"
      >
        {isOpen ? (
          <CloseOutlined className="text-lg" />
        ) : (
          <MessageOutlined className="text-xl" />
        )}
      </button>
    </div>
  );
}
