"use client";

import React, { useEffect, useRef } from "react";
import type { ChatMessage } from "@/service/chatbotService";

interface ChatbotMessageListProps {
  messages: ChatMessage[];
}

function ChatbotMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.sender === "user";

  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[82%] whitespace-pre-line rounded-xl px-3.5 py-2 text-sm leading-relaxed ${
          isUser
            ? "bg-[navy] text-white"
            : "border border-gray-200 bg-white text-gray-800"
        }`}
      >
        {message.text}
      </div>
      {message.time && (
        <span className="mt-1 px-1 text-[10px] text-gray-400">
          {message.time}
        </span>
      )}
    </div>
  );
}

export default function ChatbotMessageList({
  messages,
}: ChatbotMessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView();
  }, [messages]);

  return (
    <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50 px-4 py-3">
      {messages.map((msg) => (
        <ChatbotMessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
}
