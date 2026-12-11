"use client";

import React from "react";
import { Button } from "antd";
import { DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useTranslations } from "next-intl";
import { useOrderDraft } from "@/lib/orderDraft";

// Running total of the order draft, pinned to the bottom of the page while it has lines.
export function OrderDraftBar() {
  const t = useTranslations("OrderDraft");
  const { lines, totalQty, total, clear } = useOrderDraft();

  if (lines.length === 0) return null;

  return (
    <div
      role="status"
      className="sticky bottom-3 z-10 mt-6 mr-16 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[navy] px-4 py-3 text-white shadow-lg sm:mr-20"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <ShoppingCartOutlined className="text-lg" />
        <span>{t("kinds", { count: lines.length })}</span>
        <span>{t("totalQty", { qty: totalQty })}</span>
        <span>
          {t("total")} <strong className="text-base">${total.toLocaleString()}</strong>
        </span>
      </div>
      <Button ghost icon={<DeleteOutlined />} onClick={clear}>
        {t("clear")}
      </Button>
    </div>
  );
}
