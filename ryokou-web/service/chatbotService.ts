import { PRODUCTS } from "@/lib/data";
import {
  CHAT_REPLY_RULES,
  INITIAL_CHAT_MESSAGES,
  STOCK_PRICE_PATTERN,
  type ChatMessage,
  type ChatSender,
} from "@/lib/message-data";

export type { ChatMessage, ChatSender };

export interface ChatbotReplyLabels {
  inStock: string;
  outOfStock: string;
  replyProducts: string;
  replyContact: string;
  replyOrder: string;
  replyFallback: string;
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function buildInitialMessages(
  translate: (key: string) => string
): ChatMessage[] {
  return INITIAL_CHAT_MESSAGES.map((item) => ({
    id: item.id,
    sender: item.sender,
    text: translate(item.key),
  }));
}

export function getChatbotReply(
  query: string,
  labels: ChatbotReplyLabels
): string {
  const normalized = query.trim().toLowerCase();

  const matchedProducts = PRODUCTS.filter(
    (p) =>
      normalized.includes(p.name.toLowerCase()) ||
      normalized.includes(p.code.toLowerCase()) ||
      normalized.includes(p.category.toLowerCase())
  );

  if (matchedProducts.length > 0) {
    return matchedProducts
      .map((p) => {
        const stockLabel = p.inStock ? labels.inStock : labels.outOfStock;
        return `${p.name} (${p.code}) — $${p.price} · ${stockLabel}`;
      })
      .join("\n");
  }

  if (STOCK_PRICE_PATTERN.test(normalized)) {
    return PRODUCTS.map(
      (p) =>
        `• ${p.name} (${p.code}): $${p.price} (${
          p.inStock ? labels.inStock : labels.outOfStock
        })`
    ).join("\n");
  }

  const matchedRule = CHAT_REPLY_RULES.find((rule) =>
    rule.pattern.test(normalized)
  );
  if (matchedRule) {
    return labels[matchedRule.replyKey];
  }

  return labels.replyFallback;
}
