/**
 * @typedef {"user" | "bot"} ChatSender
 * @typedef {{ id: string; sender: ChatSender; text: string; time?: string }} ChatMessage
 * @typedef {{ id: string; sender: ChatSender; key: string }} InitialChatMessageDef
 * @typedef {{ pattern: RegExp; replyKey: "replyProducts" | "replyContact" | "replyOrder" }} ChatReplyRule
 */

/** @type {InitialChatMessageDef[]} */
export const INITIAL_CHAT_MESSAGES = [
  {
    id: "welcome",
    sender: "bot",
    key: "welcome",
  },
];

/** @type {string[]} */
export const CHAT_QUICK_REPLIES = [
  "quickProducts",
  "quickStock",
  "quickContact",
];

/** @type {RegExp} */
export const STOCK_PRICE_PATTERN = /stock|price|cost|kho|giá|在庫|価格/;

/** @type {ChatReplyRule[]} */
export const CHAT_REPLY_RULES = [
  {
    pattern: /catalog|product|sản phẩm|製品/,
    replyKey: "replyProducts",
  },
  {
    pattern: /contact|email|gmail|fax|phone|liên hệ|お問い合わせ|連絡/,
    replyKey: "replyContact",
  },
  {
    pattern: /order|đơn hàng|注文/,
    replyKey: "replyOrder",
  },
];
