"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { Button } from "antd";
import { PhoneOutlined, PrinterOutlined, ReloadOutlined } from "@ant-design/icons";
import { FLOW, TAX_PERCENT, type Order, type Status } from "@/lib/order-data";

// Text comes from messages/*.json under "OrderInfo".
type T = (key: string, values?: Record<string, string | number>) => string;

const NEW_ORDER_URL = "/product-list"; // where "reorder" and "place a new order" go

// ---------------------------------------------------------------------------
// Look: shared classes and per-status colours
// ---------------------------------------------------------------------------
const card = "rounded-lg border border-line bg-white";

/** The badge next to the order number. */
const BADGE_STYLE: Record<Status, string> = {
  PENDING: "bg-[#FBEFD5] text-[#7A4E00]",
  ACCEPT: "bg-brand-tint text-brand-dark",
  DECLINE: "bg-[#FBE5E3] text-[#9B2C22]",
  PREPARING: "bg-[#E1F3EF] text-[#0B6B5C]",
  DELIVERING: "bg-brand text-white",
  DELIVERED: "bg-[#E3F1E6] text-[#1F6B35]",
};

type StepState = "done" | "current" | "upcoming" | "declined";

/** One box in the progress bar: its border/background, text colour and number-circle colour. */
const STEP_STYLE: Record<StepState, { box: string; text: string; dot: string }> = {
  done: { box: "border-t-[#1CA08C] bg-white", text: "", dot: "bg-[#0E7A69]" },
  current: { box: "border-t-brand bg-brand-tint", text: "", dot: "bg-brand" },
  upcoming: { box: "border-t-line bg-white", text: "text-muted", dot: "bg-[#9AAEC6]" },
  declined: { box: "border-t-[#9B2C22] bg-[#FBE5E3]", text: "text-[#6E1F18]", dot: "bg-[#9B2C22]" },
};

// ---------------------------------------------------------------------------
// The page content
// ---------------------------------------------------------------------------
export default function OrderInfo({ order }: { order: Order }) {
  const t = useTranslations("OrderInfo");
  const format = useFormatter();
  const { acceptedAt, expectedDelivery } = getDateTexts(order, t);
  const [orderedDate, orderedTime] = order.orderedAt.split(" ");

  /** "2026/12/05" -> "2026/12/05(土)", with the weekday in the current language. */
  const withWeekday = (date: string) => {
    const [year, month, day] = date.split("/").map(Number);
    const weekday = format.dateTime(new Date(Date.UTC(year, month - 1, day)), {
      weekday: "short",
      timeZone: "UTC",
    });
    return `${date}(${weekday})`;
  };

  return (
    <div className="flex flex-col gap-4">
      <OrderHeader order={order} />
      {order.status === "DECLINE" && <DeclineNotice />}
      <ProgressSteps order={order} />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(480px,100%),1fr))] items-start gap-4">
        <InfoSection title={t("orderInfo")}>
          <Row label={t("orderNumber")}>
            <strong className="tabular-nums">{order.number}</strong>
          </Row>
          <Row label={t("orderedAt")}>
            <span className="tabular-nums">{withWeekday(orderedDate)} {orderedTime}</span>
          </Row>
          <Row label={t("acceptedAt")}>
            <span className="tabular-nums">{acceptedAt}</span>
          </Row>
          <Row label={t("expectedDelivery")}>
            <strong className="text-[15px] tabular-nums">{expectedDelivery}</strong>
            <div className="text-xs text-muted">{t("estimateNote")}</div>
          </Row>
          <Row label={t("salesRep")}>
            {order.salesRep.name}（{order.salesRep.office}）　TEL{" "}
            <span className="tabular-nums">{order.salesRep.phone}</span>
          </Row>
        </InfoSection>

        <InfoSection title={t("deliveryInfo")}>
          <Row label={t("deliverTo")}>
            {order.deliverTo.company} {order.deliverTo.location}
          </Row>
          <Row label={t("requestedDate")}>
            <span className="tabular-nums">{withWeekday(order.requestedDelivery)}</span>
          </Row>
          <Row label={t("notes")}>{order.notes}</Row>
        </InfoSection>
      </div>

      <ItemsTable order={order} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sections, in page order
// ---------------------------------------------------------------------------
function OrderHeader({ order }: { order: Order }) {
  const t = useTranslations("OrderInfo");
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="mb-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-2xl leading-snug font-bold text-balance">
          {t("orderDetails")}
          <span className="text-lg font-medium text-subtle tabular-nums">{order.number}</span>
          <span className={`inline-flex items-center gap-1.5 rounded px-2.5 py-0.5 text-[13px] font-bold whitespace-nowrap ${BADGE_STYLE[order.status]}`}>
            {t(`status.${order.status}.label`)}
            <span className="text-[11px] font-medium opacity-85">{order.status}</span>
          </span>
        </h1>
        <p className="text-subtle text-pretty">{t(`status.${order.status}.desc`)}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="primary" size="large" icon={<ReloadOutlined />} onClick={() => router.push(NEW_ORDER_URL)}>
          {t("reorder")}
        </Button>
        <Button size="large" icon={<PhoneOutlined />} href={`tel:${order.salesRep.phone.replaceAll("-", "")}`}>
          {t("contactSales")}
        </Button>
        <Button size="large" icon={<PrinterOutlined />} onClick={() => window.print()}>
          {t("printOrder")}
        </Button>
      </div>
    </div>
  );
}

function DeclineNotice() {
  const t = useTranslations("OrderInfo");
  const router = useRouter();

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-md border border-[#E4B4AF] border-l-4 border-l-[#9B2C22] bg-[#FBE5E3] px-4 py-3.5 text-[#6E1F18]"
    >
      <span className="flex-[1_1_400px]">{t("declineMessage")}</span>
      <Button onClick={() => router.push(NEW_ORDER_URL)}>{t("placeNewOrder")}</Button>
    </div>
  );
}

function ProgressSteps({ order }: { order: Order }) {
  const t = useTranslations("OrderInfo");

  return (
    <section aria-label={t("progress")} className={`${card} p-[18px]`}>
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-2 p-0">
        {getSteps(order.status).map(({ status, state }, i) => {
          const style = STEP_STYLE[state];
          const when = state === "upcoming" ? t("stepUpcoming") : order.history[status];
          return (
            <li key={status} className={`flex flex-col gap-1.5 rounded-md border-t-4 px-3 py-2.5 ${style.box}`}>
              <span className={`flex items-center gap-2 leading-snug font-bold ${style.text}`}>
                <span className={`flex size-6 flex-none items-center justify-center rounded-full text-xs text-white tabular-nums ${style.dot}`}>
                  {i + 1}
                </span>
                {t(`status.${status}.label`)}
              </span>
              <span className="text-xs text-muted tabular-nums">{status}　{when}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="border-l-4 border-brand pl-3">
      <h2 className="m-0 text-xl leading-snug font-bold text-balance">{title}</h2>
      {subtitle && <p className="m-0 text-[13px] text-muted">{subtitle}</p>}
    </div>
  );
}

/** A titled table. Fill it with <Row label="...">value</Row>. */
function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <SectionHeading title={title} />
      <div className={`${card} overflow-hidden`}>
        <table className="w-full border-collapse text-[13px]">
          <tbody>{children}</tbody>
        </table>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <tr>
      <th scope="row" className="w-40 border-b border-line bg-page px-3 py-2.5 text-left text-xs font-bold text-subtle">
        {label}
      </th>
      <td className="border-b border-line-soft px-3 py-2.5 align-top">{children}</td>
    </tr>
  );
}

function ItemsTable({ order }: { order: Order }) {
  const t = useTranslations("OrderInfo");
  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const tax = Math.floor((subtotal * TAX_PERCENT) / 100);

  const th = "whitespace-nowrap border-b border-line bg-line-soft px-3 py-2.5 text-xs font-bold text-subtle";
  const td = "border-b border-line-soft px-3 py-2.5 align-top";

  return (
    <section className="flex flex-col gap-2.5">
      <SectionHeading title={t("orderedItems")} subtitle={t("itemCount", { count: order.items.length })} />

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[820px] border-collapse text-[13px]">
          <thead>
            <tr>
              <th scope="col" className={`${th} text-left`}>{t("colCode")}</th>
              <th scope="col" className={`${th} text-left`}>{t("colName")}</th>
              <th scope="col" className={`${th} text-left`}>{t("colMaker")}</th>
              <th scope="col" className={`${th} text-right`}>{t("colUnitPrice")}</th>
              <th scope="col" className={`${th} text-right`}>{t("colQty")}</th>
              <th scope="col" className={`${th} text-right`}>{t("colAmount")}</th>
            </tr>
          </thead>

          <tbody>
            {order.items.map((item) => (
              <tr key={item.code}>
                <td className={`${td} whitespace-nowrap tabular-nums`}>{item.code}</td>
                <td className={`${td} min-w-60`} lang="ja">{item.name}</td>
                <td className={`${td} whitespace-nowrap`} lang="ja">{item.maker}</td>
                <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{yen(item.unitPrice)}</td>
                <td className={`${td} whitespace-nowrap text-right`}>
                  <strong className="tabular-nums">{item.qty}</strong> {item.unit}
                </td>
                <td className={`${td} whitespace-nowrap text-right font-bold tabular-nums`}>{yen(item.unitPrice * item.qty)}</td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th scope="row" colSpan={5} className={`${td} text-right font-medium text-subtle`}>{t("subtotal")}</th>
              <td className={`${td} text-right tabular-nums`}>{yen(subtotal)}</td>
            </tr>
            <tr>
              <th scope="row" colSpan={5} className={`${td} text-right font-medium text-subtle`}>{t("taxLabel", { percent: TAX_PERCENT })}</th>
              <td className={`${td} text-right tabular-nums`}>{yen(tax)}</td>
            </tr>
            <tr>
              <th scope="row" colSpan={5} className="p-3 text-right font-bold">{t("total")}</th>
              <td className="p-3 text-right text-xl font-bold tabular-nums">{yen(subtotal + tax)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Logic and helpers
// ---------------------------------------------------------------------------
type Step = { status: Status; state: StepState };

/** The boxes in the progress bar. A declined order only shows: received -> declined. */
function getSteps(status: Status): Step[] {
  if (status === "DECLINE") {
    return [
      { status: "PENDING", state: "done" },
      { status: "DECLINE", state: "declined" },
    ];
  }

  const currentIndex = FLOW.indexOf(status);
  return FLOW.map((step, i): Step => {
    if (i > currentIndex) return { status: step, state: "upcoming" };
    if (i === currentIndex && status !== "DELIVERED") return { status: step, state: "current" };
    return { status: step, state: "done" };
  });
}

/** The "accepted at" and "expected delivery" rows change wording with the status. */
function getDateTexts(order: Order, t: T) {
  const { status, history } = order;
  const at = (s: Status) => history[s] ?? "—";

  if (status === "PENDING") {
    return { acceptedAt: t("beingChecked"), expectedDelivery: t("deliveryAfterAccept") };
  }
  if (status === "DECLINE") {
    return { acceptedAt: `— (${t("declinedLabel")} ${at("DECLINE")})`, expectedDelivery: "—" };
  }
  if (status === "DELIVERED") {
    return { acceptedAt: at("ACCEPT"), expectedDelivery: `${at("DELIVERED")} ${t("deliveredSuffix")}` };
  }
  return { acceptedAt: at("ACCEPT"), expectedDelivery: order.expectedDelivery };
}

const yen = (amount: number) => `¥${amount.toLocaleString("en-US")}`;
