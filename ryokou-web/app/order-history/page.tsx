'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import type { IconType } from 'react-icons';
// Icon: Material Icons của Google (giấy phép Apache 2.0) qua thư viện react-icons
import {
  MdApartment, MdArrowBack, MdAssignmentTurnedIn, MdBlock, MdCalendarMonth, MdCheckCircle, MdClose, MdDescription,
  MdErrorOutline, MdInventory2, MdListAlt, MdLocalShipping, MdLocationOn, MdPhone,
  MdReceiptLong, MdReplay, MdSchedule, MdSearch, MdStickyNote2, MdSupportAgent, MdTag,
} from 'react-icons/md';

// mock data
const COMPANY = {
  user_name: '株式会社アルファ建設',
  user_address: '〒100-0005 東京都千代田区丸の内1-1-1 アルファビル5階',
};

const SALES = { name: '山田 太郎', office: '東京営業所', tel: '03-1234-5678' };

type Product = { product_name: string; maker_name: string; unit: string; price: number; lead: number };
type StatusKey = 'PENDING' | 'ACCEPT' | 'PREPARING' | 'DELIVERING' | 'DELIVERED' | 'DECLINE';
type Lang = 'ja' | 'en' | 'vi';

const PRODUCTS: Record<string, Product> = {
  'AC-TH-40K': { product_name: 'ルームエアコン 4.0kW 単相200V', maker_name: '東邦空調', unit: '台', price: 118000, lead: 3 },
  'AC-TH-P80': { product_name: '業務用エアコン 天井カセット形 P80', maker_name: '東邦空調', unit: '台', price: 486000, lead: 7 },
  'VN-HK-25': { product_name: '換気扇 居室用 羽根径25cm', maker_name: '北斗電機', unit: '台', price: 9980, lead: 2 },
  'BR-HK-2P20': { product_name: '分電盤用ブレーカ 2P1E 20A', maker_name: '北斗電機', unit: '個', price: 1180, lead: 2 },
  'CB-SY-VVF20': { product_name: 'VVFケーブル 2.0mm×2芯 100m巻', maker_name: '昭栄ケーブル', unit: '巻', price: 14800, lead: 3 },
  'LD-NS-40W': { product_name: 'LEDベースライト 40形 昼白色', maker_name: '日進照明', unit: '台', price: 14800, lead: 2 },
  'CH-MK-M01': { product_name: 'オフィスチェア メッシュ背 肘付き', maker_name: '三河ファニチャー', unit: '脚', price: 52000, lead: 4 },
  'DK-MK-1200': { product_name: 'ワークデスク 幅1200 ホワイト', maker_name: '三河ファニチャー', unit: '台', price: 38000, lead: 4 },
  'RF-TH-500': { product_name: '業務用冷蔵庫 縦型 500L', maker_name: '東邦空調', unit: '台', price: 398000, lead: 14 },
  'AU-TH-MTO': { product_name: '受注生産 大型空調ユニット', maker_name: '東邦空調', unit: '台', price: 3260000, lead: 45 },
};

type RawOrder = {
  code: string; status: StatusKey; h: string[]; items: [string, number][];
  desired?: string; estimate?: string; note?: string; reason?: string;
};

// h: mốc thời gian theo thứ tự pending - accept - preparing - delivery - delivered
const RAW_ORDERS: RawOrder[] = [
  {
    code: 'ORD00001312', status: 'PENDING', h: ['2026-12-10T14:32'], desired: '2026-12-18', note: '搬入は平日9:00〜16:00でお願いします。',
    items: [['AC-TH-40K', 3], ['VN-HK-25', 6], ['BR-HK-2P20', 20], ['CB-SY-VVF20', 2]]
  },
  {
    code: 'ORD00001305', status: 'PENDING', h: ['2026-12-08T09:15'],
    items: [['AU-TH-MTO', 1], ['AC-TH-P80', 2]]
  },
  {
    code: 'ORD00001298', status: 'DELIVERING', h: ['2026-12-05T10:42', '2026-12-05T15:10', '2026-12-08T09:20', '2026-12-10T08:05'],
    estimate: '2026-12-11', desired: '2026-12-11', note: '納品時に現場担当（佐藤）へお電話ください。',
    items: [['AC-TH-40K', 3], ['VN-HK-25', 6], ['BR-HK-2P20', 20], ['CB-SY-VVF20', 2]]
  },
  {
    code: 'ORD00001276', status: 'PREPARING', h: ['2026-12-01T09:15', '2026-12-02T11:30', '2026-12-09T13:00'],
    estimate: '2027-02-19', items: [['AU-TH-MTO', 1], ['LD-NS-40W', 12]]
  },
  {
    code: 'ORD00001270', status: 'ACCEPT', h: ['2026-11-28T16:05', '2026-11-30T10:20'],
    estimate: '2026-12-15', items: [['CH-MK-M01', 2], ['DK-MK-1200', 2], ['LD-NS-40W', 4], ['BR-HK-2P20', 6], ['VN-HK-25', 2]]
  },
  {
    code: 'ORD00001251', status: 'DECLINE', h: ['2026-11-20T11:20', '2026-11-21T09:40'],
    reason: 'ご指定数量の在庫を確保できなかったため、お受けできませんでした。代替品のご提案は担当営業よりご連絡いたします。',
    items: [['RF-TH-500', 1]]
  },
  {
    code: 'ORD00001233', status: 'DELIVERED', h: ['2026-11-12T13:48', '2026-11-12T17:05', '2026-11-13T10:00', '2026-11-13T15:30', '2026-11-14T11:12'],
    estimate: '2026-11-14', items: [['CH-MK-M01', 2], ['DK-MK-1200', 1], ['LD-NS-40W', 2], ['VN-HK-25', 1], ['BR-HK-2P20', 4], ['CB-SY-VVF20', 1], ['AC-TH-40K', 1]]
  },
  {
    code: 'ORD00001221', status: 'DELIVERED', h: ['2026-11-05T09:02', '2026-11-05T13:44', '2026-11-06T09:30', '2026-11-06T16:10', '2026-11-07T10:25'],
    estimate: '2026-11-07', items: [['LD-NS-40W', 24]]
  },
  {
    code: 'ORD00001190', status: 'DELIVERED', h: ['2026-10-30T10:02', '2026-10-30T14:15', '2026-10-31T09:10', '2026-10-31T15:00', '2026-11-01T10:40'],
    estimate: '2026-11-01', items: [['VN-HK-25', 2], ['BR-HK-2P20', 10], ['CB-SY-VVF20', 1]]
  },
  {
    code: 'ORD00001162', status: 'DELIVERED', h: ['2026-10-14T15:31', '2026-10-15T09:20', '2026-10-19T10:00', '2026-10-21T09:00', '2026-10-22T14:05'],
    estimate: '2026-10-22', items: [['AC-TH-P80', 2], ['CB-SY-VVF20', 3]]
  },
  {
    code: 'ORD00001104', status: 'DELIVERED', h: ['2026-09-18T15:30', '2026-09-24T11:00', '2026-11-20T09:00', '2026-11-26T09:30', '2026-11-27T13:20'],
    estimate: '2026-11-30', items: [['AU-TH-MTO', 1], ['CB-SY-VVF20', 4]]
  },
  {
    code: 'ORD00001022', status: 'DELIVERED', h: ['2026-07-22T11:10', '2026-07-22T16:40', '2026-07-24T10:00', '2026-07-27T09:00', '2026-07-28T11:00'],
    estimate: '2026-07-28', items: [['CH-MK-M01', 12], ['DK-MK-1200', 12]]
  },
  {
    code: 'ORD00000980', status: 'DELIVERED', h: ['2026-05-30T10:20', '2026-06-01T10:00', '2026-06-03T09:30', '2026-06-04T09:00', '2026-06-05T15:45'],
    estimate: '2026-06-05', items: [['RF-TH-500', 2]]
  },
  {
    code: 'ORD00000911', status: 'DELIVERED', h: ['2025-12-20T13:00', '2025-12-22T10:00', '2025-12-24T09:00', '2025-12-25T09:00', '2025-12-26T11:30'],
    estimate: '2025-12-26', items: [['LD-NS-40W', 40], ['BR-HK-2P20', 30]]
  },
];

const FLOW: StatusKey[] = ['PENDING', 'ACCEPT', 'PREPARING', 'DELIVERING', 'DELIVERED'];
function jst(s: string): Date;
function jst(s: string | undefined): Date | null;
function jst(s: string | undefined) {
  return s ? new Date(s.length === 10 ? `${s}T18:00:00+09:00` : `${s}:00+09:00`) : null;
}

type OrderItem = {
  product_code: string; product_name: string; maker_name: string; unit: string;
  quantity: number; unit_price: number; lead_time_days: number;
};
type Order = {
  order_code: string;
  status: StatusKey;
  order_date: Date;
  confirm_date: Date | null;
  estimate_arrival_date: Date | null;
  actual_arrival_date: Date | null;
  decline_reason: string | null;
  delivery_address: string;
  desired_delivery_date: Date | null;
  note: string | null;
  sales: typeof SALES;
  status_history: { status: StatusKey; changed_at: Date }[];
  items: OrderItem[];
};

//đưa về đúng dạng
const ORDERS: Order[] = RAW_ORDERS.map((r) => {
  const steps: StatusKey[] = r.status === 'DECLINE' ? ['PENDING', 'DECLINE'] : FLOW;
  return {
    order_code: r.code,
    status: r.status,
    order_date: jst(r.h[0]),
    confirm_date: r.h[1] ? jst(r.h[1]) : null,
    estimate_arrival_date: jst(r.estimate),
    actual_arrival_date: r.status === 'DELIVERED' ? jst(r.h[4]) : null,
    decline_reason: r.reason ?? null,
    delivery_address: COMPANY.user_address,
    desired_delivery_date: jst(r.desired),
    note: r.note ?? null,
    sales: SALES,
    status_history: r.h.map((t, i) => ({ status: steps[i], changed_at: jst(t) })),
    items: r.items.map(([code, qty]) => ({
      product_code: code,
      product_name: PRODUCTS[code].product_name,
      maker_name: PRODUCTS[code].maker_name,
      unit: PRODUCTS[code].unit,
      quantity: qty,
      unit_price: PRODUCTS[code].price, // giá chưa thuế
      lead_time_days: PRODUCTS[code].lead,
    })),
  };
});

type Dict = {
  home: string; title: string; detailTitle: string;
  tabActive: string; tabDone: string;
  keyword: string; keywordHint: string;
  period: string; periods: Record<number, string>;
  search: string; clear: string;
  range: (a: number, b: number, n: number) => string;
  col: Record<'code' | 'date' | 'product' | 'lines' | 'total' | 'status' | 'delivery' | 'action', string>;
  more: (n: number) => string;
  lines: (n: number) => string;
  reorder: string; call: string;
  empty: { active: string; done: string; search: (q: string) => string };
  status: Record<StatusKey, string>;
  est: (d: string) => string; estSuffix: string; delivered: (d: string) => string;
  infoOrder: string; infoDelivery: string; items: string;
  f: Record<'code' | 'date' | 'confirm' | 'declineAt' | 'delivery' | 'deliveredAt' | 'sales' | 'address' | 'desired' | 'note' | 'none', string>;
  estNote: string; confirmedNote: string; latestNote: string; declineReason: string;
  ic: Record<'code' | 'name' | 'maker' | 'price' | 'qty' | 'amount' | 'eta', string>;
  subtotal: string; tax: string; grand: string;
  contact: string; notFound: string;
  back: string; prev: string; next: string;
};

const T: Record<Lang, Dict> = {
  ja: {
    home: 'ホーム', title: '注文履歴', detailTitle: '注文詳細',
    tabActive: '処理中', tabDone: '完了',
    keyword: 'キーワード', keywordHint: '注文番号・商品名・品番・メーカー名',
    period: '注文日', periods: { 3: '過去3か月', 6: '過去6か月', 12: '過去1年', 0: 'すべて' },
    search: '検索', clear: '条件をクリア',
    range: (a: number, b: number, n: number) => `全${n}件中 ${a}〜${b}件を表示`,
    col: { code: '注文番号', date: '注文日時', product: 'ご注文商品', lines: '明細', total: '合計（税込）', status: 'ステータス', delivery: 'お届け予定日', action: '' },
    more: (n: number) => `ほか${n}点`,
    lines: (n: number) => `${n}行`,
    reorder: '再注文', call: '担当営業に電話',
    empty: { active: '処理中のご注文はありません。', done: 'この期間に完了したご注文はありません。', search: (q: string) => `「${q}」に一致するご注文はありません。` },
    status: { PENDING: '確認待ち', ACCEPT: '受注確定', PREPARING: '出荷準備中', DELIVERING: '配送中', DELIVERED: '納品済み', DECLINE: 'お断り' },
    est: (d: string) => `${d}頃`, estSuffix: '（目安）', delivered: (d: string) => `${d} 納品`,
    infoOrder: 'ご注文情報', infoDelivery: 'お届け先情報', items: 'ご注文商品',
    f: {
      code: '注文番号', date: '注文日時', confirm: '受注確定日時', declineAt: 'お断り日時', delivery: 'お届け予定日',
      deliveredAt: '納品日', sales: '担当営業', address: 'お届け先', desired: '希望納期', note: '備考', none: '指定なし',
    },
    estNote: '目安です。ご注文確認後、担当営業が確定日をお知らせします。',
    confirmedNote: '配送状況により前後する場合があります。',
    latestNote: 'お届け予定日の異なる商品は、すべてそろってからまとめてお届けします。',
    declineReason: 'お断りの理由',
    ic: { code: '品番', name: '商品名', maker: 'メーカー', price: '単価（税抜）', qty: '数量', amount: '金額（税抜）', eta: 'お届け目安' },
    subtotal: '小計（税抜）', tax: '消費税（10%）', grand: '合計（税込）',
    contact: 'ご注文の変更・キャンセルは担当営業までお電話ください。',
    notFound: 'ご注文が見つかりません。注文番号をご確認ください。',
    back: '注文履歴に戻る', prev: '前へ', next: '次へ',
  },
  en: {
    home: 'Home', title: 'Order history', detailTitle: 'Order details',
    tabActive: 'In progress', tabDone: 'Completed',
    keyword: 'Keyword', keywordHint: 'Order no., product, part no. or maker',
    period: 'Ordered', periods: { 3: 'Last 3 months', 6: 'Last 6 months', 12: 'Last 12 months', 0: 'All time' },
    search: 'Search', clear: 'Clear filters',
    range: (a: number, b: number, n: number) => `Showing ${a}–${b} of ${n}`,
    col: { code: 'Order no.', date: 'Ordered', product: 'Products', lines: 'Lines', total: 'Total (incl. tax)', status: 'Status', delivery: 'Delivery', action: '' },
    more: (n: number) => `+${n} more`,
    lines: (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`,
    reorder: 'Reorder', call: 'Call sales rep',
    empty: { active: 'No orders in progress.', done: 'No completed orders in this period.', search: (q: string) => `No orders match "${q}".` },
    status: { PENDING: 'Pending', ACCEPT: 'Accepted', PREPARING: 'Preparing', DELIVERING: 'Delivering', DELIVERED: 'Delivered', DECLINE: 'Declined' },
    est: (d: string) => `Approx. ${d}`, estSuffix: ' (estimate)', delivered: (d: string) => `Delivered ${d}`,
    infoOrder: 'Order', infoDelivery: 'Delivery', items: 'Items',
    f: {
      code: 'Order no.', date: 'Ordered', confirm: 'Accepted', declineAt: 'Declined', delivery: 'Est. delivery',
      deliveredAt: 'Delivered', sales: 'Sales rep', address: 'Deliver to', desired: 'Requested date', note: 'Notes', none: 'None',
    },
    estNote: 'Estimate only. Your sales rep will confirm the date after reviewing the order.',
    confirmedNote: 'May change depending on shipping conditions.',
    latestNote: 'Items with different dates are delivered together once everything is ready.',
    declineReason: 'Reason',
    ic: { code: 'Part no.', name: 'Product', maker: 'Maker', price: 'Unit price (excl. tax)', qty: 'Qty', amount: 'Amount (excl. tax)', eta: 'Est. delivery' },
    subtotal: 'Subtotal (excl. tax)', tax: 'Consumption tax (10%)', grand: 'Total (incl. tax)',
    contact: 'To change or cancel an order, call your sales rep.',
    notFound: 'Order not found. Check the order number.',
    back: 'Back to order history', prev: 'Previous', next: 'Next',
  },
  vi: {
    home: 'Trang chủ', title: 'Lịch sử đơn hàng', detailTitle: 'Chi tiết đơn hàng',
    tabActive: 'Đang xử lý', tabDone: 'Đã hoàn tất',
    keyword: 'Từ khóa', keywordHint: 'Mã đơn, tên sản phẩm, mã sản phẩm hoặc nhà sản xuất',
    period: 'Ngày đặt', periods: { 3: '3 tháng gần đây', 6: '6 tháng gần đây', 12: '12 tháng gần đây', 0: 'Tất cả' },
    search: 'Tìm kiếm', clear: 'Xóa bộ lọc',
    range: (a: number, b: number, n: number) => `Hiển thị ${a}–${b} trên tổng ${n}`,
    col: { code: 'Mã đơn', date: 'Ngày đặt', product: 'Sản phẩm', lines: 'Số dòng', total: 'Tổng (gồm thuế)', status: 'Trạng thái', delivery: 'Ngày giao', action: '' },
    more: (n: number) => `và ${n} sản phẩm khác`,
    lines: (n: number) => `${n} dòng`,
    reorder: 'Đặt lại', call: 'Gọi nhân viên kinh doanh',
    empty: { active: 'Không có đơn hàng đang xử lý.', done: 'Không có đơn hàng hoàn tất trong khoảng thời gian này.', search: (q: string) => `Không có đơn hàng nào khớp với "${q}".` },
    status: { PENDING: 'Chờ xác nhận', ACCEPT: 'Đã xác nhận', PREPARING: 'Đang chuẩn bị', DELIVERING: 'Đang giao', DELIVERED: 'Đã giao', DECLINE: 'Từ chối' },
    est: (d: string) => `Khoảng ${d}`, estSuffix: ' (dự kiến)', delivered: (d: string) => `Đã giao ${d}`,
    infoOrder: 'Thông tin đơn hàng', infoDelivery: 'Thông tin giao hàng', items: 'Sản phẩm đã đặt',
    f: {
      code: 'Mã đơn', date: 'Ngày đặt', confirm: 'Ngày xác nhận', declineAt: 'Ngày từ chối', delivery: 'Ngày giao dự kiến',
      deliveredAt: 'Ngày giao', sales: 'Nhân viên kinh doanh', address: 'Địa chỉ giao', desired: 'Ngày giao mong muốn', note: 'Ghi chú', none: 'Không chỉ định',
    },
    estNote: 'Chỉ là ngày dự kiến. Nhân viên kinh doanh sẽ báo ngày chính thức sau khi xác nhận đơn.',
    confirmedNote: 'Có thể thay đổi tùy tình hình vận chuyển.',
    latestNote: 'Các sản phẩm có ngày giao khác nhau sẽ được giao cùng lúc khi đã đủ hàng.',
    declineReason: 'Lý do từ chối',
    ic: { code: 'Mã SP', name: 'Tên sản phẩm', maker: 'Nhà sản xuất', price: 'Đơn giá (chưa thuế)', qty: 'Số lượng', amount: 'Thành tiền (chưa thuế)', eta: 'Giao dự kiến' },
    subtotal: 'Tạm tính (chưa thuế)', tax: 'Thuế tiêu dùng (10%)', grand: 'Tổng cộng (gồm thuế)',
    contact: 'Để thay đổi hoặc hủy đơn, vui lòng gọi cho nhân viên kinh doanh.',
    notFound: 'Không tìm thấy đơn hàng. Vui lòng kiểm tra lại mã đơn.',
    back: 'Quay lại lịch sử đơn hàng', prev: 'Trước', next: 'Sau',
  },
};
//helper

const TZ = 'Asia/Tokyo';
const fmtD = new Intl.DateTimeFormat('ja-JP', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const fmtT = new Intl.DateTimeFormat('ja-JP', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const fmtW: Record<Lang, Intl.DateTimeFormat> = {
  ja: new Intl.DateTimeFormat('ja-JP', { timeZone: TZ, weekday: 'short' }),
  en: new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }),
  vi: new Intl.DateTimeFormat('vi-VN', { timeZone: TZ, weekday: 'short' }),
};
const yen = new Intl.NumberFormat('ja-JP');

const dateW = (d: Date | null, lang: Lang) => (d ? (lang === 'ja' ? `${fmtD.format(d)}(${fmtW.ja.format(d)})` : `${fmtD.format(d)} (${fmtW[lang].format(d)})`) : '—');
const dateTime = (d: Date | null, lang: Lang) => (d ? `${dateW(d, lang)} ${fmtT.format(d)}` : '—');
const money = (n: number) => `${yen.format(n)}円`;

const TAX_RATE = 0.1;
function amounts(o: Order) {
  const subtotal = o.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const tax = Math.floor(subtotal * TAX_RATE); // làm tròn xuống phần lẻ dưới 1 yên
  return { subtotal, tax, total: subtotal + tax };
}

// ngày giao tạm tính ngày đặt + lead_time_days ngày làm việc (bỏ T7, CN)
function addBusinessDays(from: Date, days: number) {
  const d = new Date(from.getTime());
  let left = days;
  while (left > 0) {
    d.setTime(d.getTime() + 86400000);
    const wd = new Date(d.getTime() + 9 * 3600000).getUTCDay(); // thứ trong tuần theo giờ Nhật
    if (wd !== 0 && wd !== 6) left -= 1;
  }
  return d;
}
const tentative = (o: Order) => addBusinessDays(o.order_date, Math.max(...o.items.map((i) => i.lead_time_days)));

type TabKey = 'active' | 'done';
const TABS: Record<TabKey, StatusKey[]> = { active: ['PENDING', 'ACCEPT', 'PREPARING', 'DELIVERING'], done: ['DELIVERED', 'DECLINE'] };
const PAGE_SIZE = 20;

// các phần nhỏ

const Icon = ({ i: Svg, className = '' }: { i: IconType; className?: string }) => <Svg className={`oh-ic ${className}`} aria-hidden="true" focusable="false" />;

const STATUS_ICON: Record<StatusKey, IconType> = {
  PENDING: MdSchedule, ACCEPT: MdAssignmentTurnedIn, PREPARING: MdInventory2,
  DELIVERING: MdLocalShipping, DELIVERED: MdCheckCircle, DECLINE: MdBlock,
};

function Status({ s, t }: { s: StatusKey; t: Dict }) {
  return (
    <span className={`oh-st oh-st--${s.toLowerCase()}`}>
      <Icon i={STATUS_ICON[s]} />{t.status[s]}
    </span>
  );
}

function Delivery({ o, t, lang }: { o: Order; t: Dict; lang: Lang }) {
  if (o.status === 'DECLINE') return <span className="oh-mute">—</span>;
  if (o.status === 'DELIVERED') return <span className="oh-done-date">{t.delivered(dateW(o.actual_arrival_date, lang))}</span>;
  if (o.status === 'PENDING') {
    return <span>{t.est(dateW(tentative(o), lang))}<span className="oh-small oh-mute">{t.estSuffix}</span></span>;
  }
  return <strong>{dateW(o.estimate_arrival_date, lang)}</strong>;
}

// list danh sách

type ListProps = { t: Dict; lang: Lang; onOpen: (code: string) => void; onReorder: (o: Order) => void };

function OrderList({ t, lang, onOpen, onReorder }: ListProps) {
  const [tab, setTab] = useState<TabKey>('active');
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [months, setMonths] = useState(12);
  const [page, setPage] = useState(1);
  const [now] = useState(() => Date.now());

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const since = months ? new Date(now - months * 30.4375 * 86400000) : null;
    return ORDERS
      .filter((o) => !since || o.order_date >= since)
      .filter((o) => !kw || o.order_code.toLowerCase().includes(kw)
        || o.items.some((i) => [i.product_name, i.product_code, i.maker_name].some((v) => v.toLowerCase().includes(kw))))
      .sort((a, b) => b.order_date.getTime() - a.order_date.getTime());
  }, [q, months, now]);

  const counts: Record<TabKey, number> = { active: 0, done: 0 };
  filtered.forEach((o) => { counts[TABS.active.includes(o.status) ? 'active' : 'done'] += 1; });
  const rows = filtered.filter((o) => TABS[tab].includes(o.status));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const isFiltered = q !== '' || months !== 12;

  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); setQ(input); setPage(1); };
  const reset = () => { setInput(''); setQ(''); setMonths(12); setPage(1); };



  return (
    <>
      <div className="oh-head">
        <h1><Icon i={MdReceiptLong} className="oh-h-icon" />{t.title}</h1>
      </div>

      <form className="oh-filter" onSubmit={submit} role="search">
        <label className="oh-field oh-field--grow">
          <span>{t.keyword}</span>
          <span className="oh-input">
            <Icon i={MdSearch} />
            <input type="search" value={input} placeholder={t.keywordHint} onChange={(e) => setInput(e.target.value)} />
          </span>
        </label>
        <label className="oh-field">
          <span>{t.period}</span>
          <span className="oh-input">
            <Icon i={MdCalendarMonth} />
            <select value={months} onChange={(e) => { setMonths(Number(e.target.value)); setPage(1); }}>
              {[3, 6, 12, 0].map((m) => <option key={m} value={m}>{t.periods[m]}</option>)}
            </select>
          </span>
        </label>
        <button type="submit" className="oh-btn oh-btn--main"><Icon i={MdSearch} />{t.search}</button>
        {isFiltered && <button type="button" className="oh-btn oh-btn--ghost" onClick={reset}><Icon i={MdClose} />{t.clear}</button>}
      </form>

      <div className="oh-card oh-card--table">
        <div className="oh-tabbar">
          <div role="tablist" className="oh-tabs">
            {(['active', 'done'] as const).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k}
                className={tab === k ? 'is-on' : ''} onClick={() => { setTab(k); setPage(1); }}>
                <Icon i={k === 'active' ? MdLocalShipping : MdCheckCircle} />
                {k === 'active' ? t.tabActive : t.tabDone}
                <span className="oh-count">{counts[k]}</span>
              </button>
            ))}
          </div>
          {rows.length > 0 && <p className="oh-range">{t.range((cur - 1) * PAGE_SIZE + 1, Math.min(cur * PAGE_SIZE, rows.length), rows.length)}</p>}
        </div>

        {rows.length === 0 ? (
          <div className="oh-empty">
            <Icon i={MdSearch} className="oh-empty-icon" />
            <p>{q ? t.empty.search(q) : t.empty[tab]}</p>
            {isFiltered && <button type="button" className="oh-btn oh-btn--sub" onClick={reset}><Icon i={MdClose} />{t.clear}</button>}
          </div>
        ) : (
          <table className="oh-table oh-list">
            <thead>
              <tr>
                <th scope="col">{t.col.code}</th>
                <th scope="col">{t.col.date}</th>
                <th scope="col">{t.col.product}</th>
                <th scope="col" className="oh-r">{t.col.lines}</th>
                <th scope="col" className="oh-r">{t.col.total}</th>
                <th scope="col">{t.col.status}</th>
                <th scope="col">{t.col.delivery}</th>
                <th scope="col"><span className="oh-sr">{t.reorder}</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((o) => (
                <tr key={o.order_code}>
                  <td className="c-code"><a href={`#${o.order_code}`} onClick={(e) => { e.preventDefault(); onOpen(o.order_code); }}>{o.order_code}</a></td>
                  <td className="c-date">{dateTime(o.order_date, lang)}</td>
                  <td className="c-prod" lang="ja">
                    {o.items[0].product_name}
                    {o.items.length > 1 && <span className="oh-small oh-mute"> {t.more(o.items.length - 1)}</span>}
                  </td>
                  <td className="c-lines oh-r">{t.lines(o.items.length)}</td>
                  <td className="c-total oh-r">{money(amounts(o).total)}</td>
                  <td className="c-st"><Status s={o.status} t={t} /></td>
                  <td className="c-dl"><Delivery o={o} t={t} lang={lang} /></td>
                  <td className="c-act">
                    <button type="button" className="oh-btn oh-btn--row" onClick={() => onReorder(o)}>
                      <Icon i={MdReplay} />{t.reorder}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <nav className="oh-pager" aria-label="pagination">
          <button type="button" className="oh-pg" disabled={cur === 1} onClick={() => setPage(cur - 1)}>{t.prev}</button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button key={p} type="button" className={`oh-pg${p === cur ? ' is-on' : ''}`} aria-current={p === cur ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>
          ))}
          <button type="button" className="oh-pg" disabled={cur === pages} onClick={() => setPage(cur + 1)}>{t.next}</button>
        </nav>
      )}

    </>
  );
}

// chi tiết sản phẩm

function Steps({ o, t, lang }: { o: Order; t: Dict; lang: Lang }) {
  const steps: StatusKey[] = o.status === 'DECLINE' ? ['PENDING', 'DECLINE'] : FLOW;
  const at =Object.fromEntries(o.status_history.map((h) => [h.status, h.changed_at]));
  const now = steps.indexOf(o.status);
  return (
    <ol className="oh-steps">
      {steps.map((s, i) => (
        <li key={s} className={i < now ? 'is-done' : i === now ? `is-now${s === 'DECLINE' ? ' is-ng' : ''}` : ''} aria-current={i === now ? 'step' : undefined}>
          <span className="oh-step-icon"><Icon i={STATUS_ICON[s]} /></span>
          <span className="oh-step-text">
            <b>{t.status[s]}</b>
            <span>{at[s] ? dateTime(at[s], lang) : ''}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Row({ icon, label, children }: { icon: IconType; label: string; children: ReactNode }) {
  return (
    <div className="oh-kv-row">
      <dt><Icon i={icon} />{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

type DetailProps = { code: string; t: Dict; lang: Lang; onBack: () => void; onReorder: (o: Order) => void };

function OrderDetail({ code, t, lang, onBack, onReorder }: DetailProps) {
  const o = ORDERS.find((x) => x.order_code === code);

  if (!o) {
    return (
      <>
        <div className="oh-card oh-empty">
          <Icon i={MdErrorOutline} className="oh-empty-icon" />
          <p>{t.notFound}</p>
          <button type="button" className="oh-btn oh-btn--sub" onClick={onBack}><Icon i={MdArrowBack} />{t.back}</button>
        </div>
      </>
    );
  }

  const a = amounts(o);
  const pending = o.status === 'PENDING';
  const mixed = pending && new Set(o.items.map((i) => i.lead_time_days)).size > 1;

  return (
    <>
      <a href="#" className="oh-back" onClick={(e) => { e.preventDefault(); onBack(); }}><Icon i={MdArrowBack} />{t.back}</a>
      <div className="oh-head">
        <h1>
          <Icon i={MdDescription} className="oh-h-icon" />{t.detailTitle}
          <span className="oh-h-code">{o.order_code}</span>
          <Status s={o.status} t={t} />
        </h1>
        <div className="oh-actions">
          <button type="button" className="oh-btn oh-btn--main oh-btn--lg" onClick={() => onReorder(o)}><Icon i={MdReplay} />{t.reorder}</button>
          <a className="oh-btn oh-btn--sub oh-btn--icon" href={`tel:${o.sales.tel.replaceAll('-', '')}`} title={`${t.call} ${o.sales.tel}`} aria-label={`${t.call} ${o.sales.tel}`}><Icon i={MdPhone} /></a>
        </div>
      </div>

      <div className="oh-card oh-card--steps">
        <Steps o={o} t={t} lang={lang} />
      </div>

      {o.status === 'DECLINE' && (
        <div className="oh-alert oh-alert--ng" role="note">
          <Icon i={MdErrorOutline} className="oh-alert-icon" />
          <div><b>{t.declineReason}</b><p>{o.decline_reason}</p></div>
        </div>
      )}

      <div className="oh-cols">
        <section className="oh-card">
          <h2><Icon i={MdReceiptLong} />{t.infoOrder}</h2>
          <dl className="oh-kv">
            <Row icon={MdTag} label={t.f.code}>{o.order_code}</Row>
            <Row icon={MdCalendarMonth} label={t.f.date}>{dateTime(o.order_date, lang)}</Row>
            <Row icon={o.status === 'DECLINE' ? MdBlock : MdAssignmentTurnedIn} label={o.status === 'DECLINE' ? t.f.declineAt : t.f.confirm}>{dateTime(o.confirm_date, lang)}</Row>
            <Row icon={MdLocalShipping} label={o.status === 'DELIVERED' ? t.f.deliveredAt : t.f.delivery}>
              <Delivery o={o} t={t} lang={lang} />
              {pending && <p className="oh-small oh-sub">{t.estNote}</p>}
              {['ACCEPT', 'PREPARING', 'DELIVERING'].includes(o.status) && <p className="oh-small oh-sub">{t.confirmedNote}</p>}
              {mixed && <p className="oh-small oh-sub">{t.latestNote}</p>}
            </Row>
            <Row icon={MdSupportAgent} label={t.f.sales}>
              {o.sales.name}（{o.sales.office}）
              <a className="oh-tel" href={`tel:${o.sales.tel.replaceAll('-', '')}`}><Icon i={MdPhone} />{o.sales.tel}</a>
            </Row>
          </dl>
        </section>
        <section className="oh-card">
          <h2><Icon i={MdLocationOn} />{t.infoDelivery}</h2>
          <dl className="oh-kv">
            <Row icon={MdApartment} label={t.f.address}>{COMPANY.user_name}<br />{o.delivery_address}</Row>
            <Row icon={MdCalendarMonth} label={t.f.desired}>{o.desired_delivery_date ? dateW(o.desired_delivery_date, lang) : <span className="oh-mute">{t.f.none}</span>}</Row>
            <Row icon={MdStickyNote2} label={t.f.note}>{o.note ?? <span className="oh-mute">{t.f.none}</span>}</Row>
          </dl>
        </section>
      </div>

      <section className="oh-card oh-card--table">
        <h2 className="oh-h2-pad"><Icon i={MdListAlt} />{t.items}</h2>
        <table className="oh-table oh-items">
          <thead>
            <tr>
              <th scope="col">{t.ic.code}</th>
              <th scope="col">{t.ic.name}</th>
              <th scope="col">{t.ic.maker}</th>
              <th scope="col" className="oh-r">{t.ic.price}</th>
              <th scope="col" className="oh-r">{t.ic.qty}</th>
              <th scope="col" className="oh-r">{t.ic.amount}</th>
              {pending && <th scope="col">{t.ic.eta}</th>}
            </tr>
          </thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.product_code}>
                <td className="i-code">{i.product_code}</td>
                <td className="i-name" lang="ja">{i.product_name}</td>
                <td className="i-maker" lang="ja">{i.maker_name}</td>
                <td className="i-price oh-r">{money(i.unit_price)}</td>
                <td className="i-qty oh-r">{yen.format(i.quantity)} {i.unit}</td>
                <td className="i-amt oh-r">{money(i.unit_price * i.quantity)}</td>
                {pending && <td className="i-eta">{t.est(dateW(addBusinessDays(o.order_date, i.lead_time_days), lang))}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        <table className="oh-sum">
          <tbody>
            <tr><th scope="row">{t.subtotal}</th><td>{money(a.subtotal)}</td></tr>
            <tr><th scope="row">{t.tax}</th><td>{money(a.tax)}</td></tr>
            <tr className="is-total"><th scope="row">{t.grand}</th><td>{money(a.total)}</td></tr>
          </tbody>
        </table>
      </section>

      <p className="oh-foot"><Icon i={MdPhone} />{t.contact}</p>
    </>
  );
}

// trang

const readHash = () => decodeURIComponent(window.location.hash.slice(1)) || null;

// Next.js page không nhận props tuỳ ý: lấy ngôn ngữ từ next-intl
export default function OrderHistoryPage() {
  const locale = useLocale();
  const lang: Lang = locale === 'en' || locale === 'vi' ? locale : 'ja';
  const t = T[lang];
  // window không tồn tại khi render phía server, nên đọc hash sau khi mount
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    const onHash = () => setCode(readHash());
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [code]);

  const open = (c: string) => { window.location.hash = c; };
  const back = () => {
    if (window.location.hash) window.history.pushState(null, '', window.location.pathname + window.location.search);
    setCode(null);
  };
  // TODO: chưa có giỏ hàng để thêm lại sản phẩm
  const reorder = (o: Order) => { void o; };

  return (
    <main className="oh" lang={lang}>
      <style>{CSS}</style>
      {code
        ? <OrderDetail code={code} t={t} lang={lang} onBack={back} onReorder={reorder} />
        : <OrderList t={t} lang={lang} onOpen={open} onReorder={reorder} />}
    </main>
  );
}

// style mã màu tailwan

const CSS = `
    .oh {
      --slate-50:#f8fafc; --slate-100:#f1f5f9; --slate-200:#e2e8f0; --slate-300:#cbd5e1; --slate-400:#94a3b8;
      --slate-500:#64748b; --slate-600:#475569; --slate-700:#334155; --slate-800:#1e293b; --slate-900:#0f172a;
      --blue-50:#eff6ff; --blue-100:#dbeafe; --blue-500:#3b82f6; --blue-600:#2563eb; --blue-700:#1d4ed8; --blue-800:#1e40af; --blue-900:#1e3a8a;
      --green-50:#f0fdf4; --green-200:#bbf7d0; --green-700:#15803d;
      --red-50:#fef2f2; --red-200:#fecaca; --red-700:#b91c1c;
      --orange-700:#c2410c; --indigo-700:#4338ca; --sky-700:#0369a1;
      width:100%; margin:0; padding:0 0 40px; background:#fff; color:var(--slate-900);
      font-family:Arial,"Helvetica Neue",Helvetica,"Hiragino Kaku Gothic ProN","Hiragino Sans",Meiryo,"Yu Gothic UI",sans-serif;
      font-size:14px; line-height:1.6;
    }
    .oh *, .oh *::before, .oh *::after { box-sizing:border-box; }
    .oh a { color:var(--blue-700); text-underline-offset:2px; }
    .oh a:hover { color:#c2410c; }
    .oh button, .oh input, .oh select { font:inherit; }
    .oh :focus-visible { outline:2px solid var(--blue-600); outline-offset:2px; }
    .oh-ic { flex:none; width:1.15em; height:1.15em; vertical-align:-0.2em; }
    .oh .oh-r { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .oh-mute { color:var(--slate-500); }
    .oh-small { font-size:13px; color:var(--slate-600); }
    .oh-sub { margin:2px 0 0; }
    .oh-sr { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }

    .oh-back { display:inline-flex; align-items:center; gap:4px; margin:0 0 8px; font-size:13px; }
    .oh-card--table { overflow-x:auto; position:relative; }

    .oh-head { display:flex; align-items:flex-end; justify-content:space-between; gap:10px 20px; flex-wrap:wrap; padding-bottom:6px; margin-bottom:14px; border-bottom:3px solid var(--blue-700); }
    .oh h1 { font-size:22px; line-height:1.35; margin:0; font-weight:700; display:flex; align-items:center; flex-wrap:wrap; gap:6px 12px; }
    .oh-h-icon { color:var(--blue-700); width:26px; height:26px; }
    .oh-h-code { font-size:18px; font-weight:400; color:var(--slate-700); font-variant-numeric:tabular-nums; }
    .oh h2 { margin:0; padding:6px 10px; font-size:15px; display:flex; align-items:center; gap:6px;
      background:linear-gradient(#f8fafc,#e8eef6); border-top:2px solid var(--blue-700); border-bottom:1px solid var(--slate-300); }
    .oh h2 .oh-ic { color:var(--blue-700); }
    .oh-actions { display:flex; gap:8px; align-items:center; }

    .oh-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:38px; padding:0 16px;
      border:0; border-radius:6px; cursor:pointer; font-weight:700; text-decoration:none; position:relative; top:0; }
    .oh-btn:active:not(:disabled) { top:2px; }
    .oh-btn:disabled { opacity:.5; cursor:not-allowed; }
    .oh-btn--main { color:#fff; background:linear-gradient(#3b82f6,#1d4ed8); box-shadow:0 2px 0 var(--blue-900),0 3px 6px rgba(15,23,42,.25); text-shadow:0 1px 0 rgba(0,0,0,.2); }
    .oh-btn--main:hover:not(:disabled) { background:linear-gradient(#60a5fa,#2563eb); }
    .oh-btn--main:active:not(:disabled) { box-shadow:0 0 0 var(--blue-900),0 1px 2px rgba(15,23,42,.25); }
    .oh-btn--sub { color:var(--slate-800); background:linear-gradient(#ffffff,#e9eef4); box-shadow:0 1px 0 #fff inset,0 0 0 1px var(--slate-300),0 2px 0 var(--slate-300),0 3px 5px rgba(15,23,42,.10); }
    .oh-btn--sub:hover:not(:disabled) { background:linear-gradient(#ffffff,#f3f6fa); color:var(--blue-700); }
    .oh-btn--sub:active:not(:disabled) { box-shadow:0 0 0 1px var(--slate-300),0 0 0 var(--slate-300); }
    .oh-btn--ghost { color:var(--blue-700); background:none; text-decoration:underline; font-weight:400; padding:0 6px; }
    .oh-btn--lg { min-height:44px; padding:0 22px; font-size:15px; border-radius:8px; }
    .oh-btn--icon { width:44px; height:44px; min-height:0; padding:0; border-radius:50%; color:var(--blue-700); }
    .oh-btn--icon .oh-ic { width:22px; height:22px; }
    .oh-btn--row { min-height:30px; padding:0 10px; border-radius:4px; font-size:13px; color:var(--slate-800); background:linear-gradient(#ffffff,#e9eef4);
      box-shadow:0 0 0 1px var(--slate-300),0 1px 0 var(--slate-300),0 2px 3px rgba(15,23,42,.08); }
    .oh-btn--row { white-space:nowrap; }
    .oh-btn--row .oh-ic { color:var(--blue-700); }
    .oh-btn--row:hover { color:var(--blue-700); }

    .oh-filter { display:flex; align-items:flex-end; gap:10px; flex-wrap:wrap; padding:10px 12px; margin-bottom:16px;
      background:var(--slate-50); border:1px solid var(--slate-300); border-radius:6px; }
    .oh-field { display:flex; flex-direction:column; gap:2px; font-size:13px; font-weight:700; color:var(--slate-700); }
    .oh-field--grow { flex:1 1 280px; }
    .oh-input { position:relative; display:flex; align-items:center; }
    .oh-input > .oh-ic { position:absolute; left:8px; color:var(--slate-500); pointer-events:none; }
    .oh-input input, .oh-input select { width:100%; min-height:36px; padding:0 8px 0 30px; border:1px solid var(--slate-400); border-radius:4px;
      background:#fff; font-size:14px; font-weight:400; color:var(--slate-900); box-shadow:inset 0 1px 2px rgba(15,23,42,.08); }
    .oh-input select { padding-right:24px; }

    .oh-card { margin-bottom:18px; }
    .oh-tabbar { display:flex; align-items:flex-end; justify-content:space-between; gap:8px; flex-wrap:wrap; border-bottom:3px solid var(--blue-700); }
    .oh-tabs { display:flex; gap:3px; }
    .oh-tabs button { display:inline-flex; align-items:center; gap:6px; min-height:38px; padding:0 18px; border:0; border-radius:6px 6px 0 0; cursor:pointer;
      font-weight:700; color:var(--slate-700); background:linear-gradient(#f1f5f9,#dfe6ee); box-shadow:inset 0 0 0 1px var(--slate-300); }
    .oh-tabs button:hover { color:var(--blue-700); }
    .oh-tabs button.is-on { color:#fff; background:linear-gradient(#2563eb,#1d4ed8); box-shadow:none; }
    .oh-count { min-width:22px; padding:0 6px; border-radius:10px; background:#fff; color:var(--slate-700); font-size:12px; line-height:18px; text-align:center; }
    .oh-tabs button.is-on .oh-count { color:var(--blue-700); }
    .oh-range { margin:0 0 4px; font-size:13px; color:var(--slate-600); }

    .oh-table { width:100%; border-collapse:collapse; border:1px solid var(--slate-300); }
    .oh-table th, .oh-table td { padding:7px 8px; border:1px solid var(--slate-300); text-align:left; vertical-align:middle; line-height:1.45; }
    .oh-table thead th { background:#fff; font-size:13px; font-weight:700; color:var(--slate-700); white-space:nowrap; }
    .oh-list { border-top:0; }
    .oh-list .c-code a { font-weight:700; font-variant-numeric:tabular-nums; }
    .oh-list .c-date, .oh-list .c-dl { white-space:nowrap; font-variant-numeric:tabular-nums; }
    .oh-list .c-prod { min-width:12em; }
    .oh-list .c-total { font-weight:700; }
    .oh-list .c-act { text-align:center; }
    .oh-list .c-act, .oh-list thead th:last-child { position:sticky; right:0; background:#fff; box-shadow:-1px 0 0 var(--slate-300); }
    .oh-done-date { color:var(--slate-600); }

    .oh-st { display:inline-flex; align-items:center; gap:3px; padding:1px 7px 1px 5px; border-radius:3px; font-size:12px; font-weight:700; color:#fff; white-space:nowrap; line-height:1.6; }
    .oh-st .oh-ic { width:14px; height:14px; }
    .oh-st--pending { background:var(--orange-700); }
    .oh-st--accept { background:var(--blue-700); }
    .oh-st--preparing { background:var(--indigo-700); }
    .oh-st--delivering { background:var(--sky-700); }
    .oh-st--delivered { background:var(--green-700); }
    .oh-st--decline { background:var(--red-700); }

    .oh-empty { padding:28px 12px; text-align:center; color:var(--slate-600); border:1px solid var(--slate-300); border-top:0; }
    .oh-card.oh-empty { border-top:1px solid var(--slate-300); }
    .oh-empty p { margin:6px 0 12px; }
    .oh-empty-icon { width:32px; height:32px; color:var(--slate-400); }

    .oh-pager { display:flex; justify-content:center; gap:4px; margin:0 0 16px; flex-wrap:wrap; }
    .oh-pg { min-width:34px; min-height:34px; padding:0 8px; border:1px solid var(--slate-300); border-radius:4px; background:#fff; color:var(--blue-700); cursor:pointer; }
    .oh-pg.is-on { background:var(--blue-700); border-color:var(--blue-700); color:#fff; font-weight:700; }
    .oh-pg:disabled { opacity:.5; cursor:not-allowed; }

    .oh-card--steps { margin-bottom:16px; }
    .oh-steps { list-style:none; margin:0; padding:0; display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); gap:2px; }
    .oh-steps li { display:flex; align-items:center; gap:6px; padding:7px 16px 7px 20px; background:var(--slate-100); color:var(--slate-600);
      clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%,10px 50%); }
    .oh-steps li:first-child { padding-left:10px; clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%); }
    .oh-step-icon { display:flex; }
    .oh-step-icon .oh-ic { width:18px; height:18px; }
    .oh-step-text { display:flex; flex-direction:column; line-height:1.3; min-width:0; }
    .oh-step-text b { font-size:13px; }
    .oh-step-text span { font-size:12px; font-variant-numeric:tabular-nums; min-height:1.3em; }
    .oh-steps .is-done { background:var(--blue-100); color:var(--blue-900); }
    .oh-steps .is-now { background:linear-gradient(#2563eb,#1d4ed8); color:#fff; }
    .oh-steps .is-now.is-ng { background:var(--red-700); }

    .oh-alert { display:flex; gap:8px; align-items:flex-start; padding:8px 12px; border-radius:4px; margin:0 0 14px; border:1px solid; }
    .oh-alert p { margin:2px 0 0; }
    .oh-alert-icon { width:20px; height:20px; margin-top:1px; }
    .oh-alert--ng { background:var(--red-50); border-color:var(--red-200); color:var(--red-700); }
    .oh-alert--ng p { color:var(--slate-800); }

    .oh-cols { display:grid; grid-template-columns:1fr 1fr; gap:16px; align-items:start; }
    .oh-cols .oh-card { margin-bottom:16px; }
    .oh-kv { margin:0; border:1px solid var(--slate-300); border-top:0; }
    .oh-kv-row { display:grid; grid-template-columns:9.5em minmax(0,1fr); }
    .oh-kv-row + .oh-kv-row { border-top:1px solid var(--slate-300); }
    .oh-kv dt { display:flex; align-items:flex-start; gap:4px; padding:7px 8px; border-right:1px solid var(--slate-300); font-size:13px; font-weight:700; color:var(--slate-700); }
    .oh-kv dt .oh-ic { color:var(--slate-500); margin-top:1px; }
    .oh-kv dd { margin:0; padding:7px 8px; overflow-wrap:anywhere; }
    .oh-tel { display:inline-flex; align-items:center; gap:3px; margin-left:6px; font-weight:700; }

    .oh-items { border-top:0; }
    .oh-items .i-code { color:var(--slate-600); font-variant-numeric:tabular-nums; white-space:nowrap; }
    .oh-items .i-eta { white-space:nowrap; font-size:13px; }
    .oh-sum { margin:-1px 0 0 auto; border-collapse:collapse; min-width:320px; font-variant-numeric:tabular-nums; }
    .oh-sum th, .oh-sum td { padding:6px 8px; text-align:right; font-weight:400; border:1px solid var(--slate-300); }
    .oh-sum th { color:var(--slate-700); font-size:13px; }
    .oh-sum .is-total th { font-weight:700; font-size:14px; }
    .oh-sum .is-total td { font-weight:700; font-size:20px; color:var(--red-700); background:#fff; }
    .oh-foot { display:flex; align-items:center; gap:4px; color:var(--slate-600); font-size:13px; margin:10px 0 0; }
    .oh-foot::before { content:"※"; }
    .oh-foot .oh-ic { display:none; }

    @media print {
      .oh-actions, .oh-filter, .oh-pager { display:none !important; }
      .oh { max-width:none; padding:0; }
      .oh-steps li, .oh h2, .oh-table thead th { -webkit-print-color-adjust:exact; print-color-adjust:exact; }
    }
    @media (prefers-reduced-motion:reduce) { .oh-btn:active { top:0 !important; } }
    `;