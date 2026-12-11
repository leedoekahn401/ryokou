// Order types and data for <OrderInfo />. The text lives in messages/*.json ("OrderInfo").
// To go live, replace getOrder() at the bottom with a call to your API.

export type Status = "PENDING" | "ACCEPT" | "DECLINE" | "PREPARING" | "DELIVERING" | "DELIVERED";

export type Order = {
  number: string;
  status: Status;
  /** When each status was reached. Only statuses already reached need an entry. */
  history: Partial<Record<Status, string>>;
  orderedAt: string; // "YYYY/MM/DD HH:mm"
  expectedDelivery: string; // "YYYY/MM/DD"
  requestedDelivery: string; // "YYYY/MM/DD"
  salesRep: { name: string; office: string; phone: string };
  deliverTo: { company: string; location: string };
  notes: string;
  items: {
    code: string;
    name: string;
    maker: string;
    unitPrice: number; // yen, before tax
    qty: number;
    unit: string;
  }[];
};

/** The normal order lifecycle, in order. DECLINE is the exception path out of PENDING. */
export const FLOW: Status[] = ["PENDING", "ACCEPT", "PREPARING", "DELIVERING", "DELIVERED"];

export const TAX_PERCENT = 10;

// To preview another state, change `status` and `history`, e.g.
//   status: "DECLINE", history: { PENDING: "2026/12/05 10:42", DECLINE: "2026/12/05 15:10" }
const SAMPLE_ORDER: Order = {
  number: "SO-2026-001298",
  status: "DELIVERING",
  history: {
    PENDING: "2026/12/05 10:42",
    ACCEPT: "2026/12/05 15:10",
    PREPARING: "2026/12/08 09:20",
    DELIVERING: "2026/12/10 08:05",
  },
  orderedAt: "2026/12/05 10:42",
  expectedDelivery: "2026/12/11",
  requestedDelivery: "2026/12/11",
  salesRep: { name: "田中 一郎", office: "津営業所", phone: "059-269-5770" },
  deliverTo: { company: "株式会社サンプル建設", location: "本社（〒[郵便番号] [住所]）" },
  notes: "搬入は平日9:00〜16:00でお願いします。",
  items: [
    { code: "AC-DK-40002", name: "ルームエアコン 4.0kW 単相200V 主に14畳用", maker: "ダイキン工業", unitPrice: 118000, qty: 3, unit: "台" },
    { code: "VN-MI-V25", name: "換気扇 居室用 羽根径25cm", maker: "三菱電機", unitPrice: 9980, qty: 6, unit: "台" },
    { code: "BR-PN-2P20", name: "分電盤用ブレーカ 2P1E 20A", maker: "パナソニック", unitPrice: 1180, qty: 20, unit: "個" },
    { code: "CB-FR-VVF20", name: "VVFケーブル 2.0mm×2芯 100m巻", maker: "古河電気工業", unitPrice: 14800, qty: 2, unit: "巻" },
  ],
};

/** Replace with a call to your API. Return null when the order doesn't exist. */
export async function getOrder(): Promise<Order | null> {
  return SAMPLE_ORDER;
}
