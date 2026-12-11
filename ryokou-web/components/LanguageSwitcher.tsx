"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Select } from "antd";
import { GlobalOutlined } from "@ant-design/icons";
import { setLocale } from "@/i18n/actions";
import { locales, localeLabels } from "@/i18n/config";

export default function LanguageSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleChange = (value: string) => {
    startTransition(async () => {
      await setLocale(value);
      router.refresh();
    });
  };

  return (
    <Select
      aria-label={t("language")}
      value={locale}
      onChange={handleChange}
      loading={isPending}
      disabled={isPending}
      prefix={<GlobalOutlined />}
      options={locales.map((l) => ({ value: l, label: localeLabels[l] }))}
      popupMatchSelectWidth={false}
      className="w-[136px] shrink-0 sm:w-[150px]"
    />
  );
}
