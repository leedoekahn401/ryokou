"use client";

import React from "react";
import { Button, Input } from "antd";
import {
  FileSearchOutlined,
  MessageOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useTranslations } from "next-intl";
import { openChat } from "@/lib/chat-events";

export type SearchMode = "keyword" | "text";

const EXAMPLE_KEYS = ["example1", "example2", "example3"] as const;

interface ProductSearchProps {
  mode: SearchMode;
  onModeChange: (mode: SearchMode) => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  text: string;
  onTextChange: (value: string) => void;
  onSearch: (text: string) => void;
}

export function ProductSearch({
  mode,
  onModeChange,
  keyword,
  onKeywordChange,
  text,
  onTextChange,
  onSearch,
}: ProductSearchProps) {
  const t = useTranslations("ProductSearch");
  const currentQuery = mode === "keyword" ? keyword : text;

  const modes: { value: SearchMode; label: string; icon: React.ReactNode }[] = [
    { value: "keyword", label: t("modeKeyword"), icon: <SearchOutlined /> },
    { value: "text", label: t("modeText"), icon: <FileSearchOutlined /> },
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[20px] font-bold text-slate-900">
            {t("title")}
          </h2>
        </div>

        <div
          role="radiogroup"
          aria-label={t("modeLabel")}
          className="flex w-full overflow-hidden rounded-md border border-slate-300 sm:w-auto sm:shrink-0"
        >
          {modes.map((item) => {
            const active = mode === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onModeChange(item.value)}
                className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 border-0 px-1 py-2.5 text-sm font-bold transition-colors sm:flex-none sm:px-5 ${active
                  ? "bg-[navy] text-white"
                  : "bg-white text-slate-800 hover:bg-slate-50"
                  }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <form
        className="mt-5"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(currentQuery);
        }}
      >
        {mode === "keyword" ? (
          <>
            <label
              htmlFor="product-search-keyword"
              className="mb-2 block text-sm font-bold text-slate-900"
            >
              {t("keywordLabel")}
            </label>
            <Input
              id="product-search-keyword"
              size="large"
              allowClear
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder={t("keywordPlaceholder")}
              value={keyword}
              onChange={(e) => onKeywordChange(e.target.value)}
            />
          </>
        ) : (
          <>
            <label
              htmlFor="product-search-text"
              className="mb-2 block text-sm font-bold text-slate-900"
            >
              {t("textLabel")}
            </label>
            <Input.TextArea
              id="product-search-text"
              rows={3}
              placeholder={t("textPlaceholder")}
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  onSearch(text);
                }
              }}
              className="text-base"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-500">
                {t("examplesLabel")}
              </span>
              {EXAMPLE_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onTextChange(t(key));
                    onSearch(t(key));
                  }}
                  className="cursor-pointer rounded-full border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 hover:border-[navy] hover:text-[navy]"
                >
                  {t(key)}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            type="primary"
            htmlType="submit"
            size="medium"
            icon={<SearchOutlined />}
            className="h-10 px-6 font-bold"
          >
            {t("search")}
          </Button>
          <Button
            size="medium"
            icon={<MessageOutlined />}
            onClick={() => openChat(currentQuery)}
            className="h-10 px-6 font-bold"
          >
            {t("chat")}
          </Button>
        </div>
      </form>
    </section>
  );
}
