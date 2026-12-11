"use client";

import React from "react";
import { FilterOutlined } from "@ant-design/icons";
import { Checkbox, Divider, Radio, Slider, Space, Typography } from "antd";
import { useTranslations } from "next-intl";
import { CATEGORY_LABELS } from "@/lib/data";

type CategoryKey = import("@/lib/data").CategoryKey;

export type PriceSortOrder = "default" | "asc" | "desc";

const { Text } = Typography;

const CATEGORIES = Object.keys(CATEGORY_LABELS) as CategoryKey[];

interface ProductFilterProps {
  selectedCategories: CategoryKey[];
  categoryCounts: Record<CategoryKey, number>;
  onToggleCategory: (category: CategoryKey, checked: boolean) => void;
  priceRange: [number, number];
  maxPrice: number;
  onPriceRangeChange: (range: [number, number]) => void;
  inStockOnly: boolean;
  inStockCount: number;
  onInStockOnlyChange: (checked: boolean) => void;
  priceSort: PriceSortOrder;
  onPriceSortChange: (sort: PriceSortOrder) => void;
  onClearAll: () => void;
}

export function ProductFilter({
  selectedCategories,
  categoryCounts,
  onToggleCategory,
  priceRange,
  maxPrice,
  onPriceRangeChange,
  inStockOnly,
  inStockCount,
  onInStockOnlyChange,
  priceSort,
  onPriceSortChange,
  onClearAll,
}: ProductFilterProps) {
  const t = useTranslations("ProductList");
  const hasActiveFilters =
    selectedCategories.length > 0 ||
    inStockOnly ||
    priceSort !== "default" ||
    priceRange[0] > 0 ||
    priceRange[1] < maxPrice;

  return (
    <div className="rounded-lg border border-[#e6edf5] bg-white p-4">
      <div className="flex items-center justify-between">
        <Space size={8}>
          <FilterOutlined className="text-[15px]" />
          <Text strong className="text-[15px]">
            {t("filters")}
          </Text>
        </Space>
        <button
          type="button"
          onClick={onClearAll}
          disabled={!hasActiveFilters}
          className="cursor-pointer border-none bg-transparent p-0 text-[13px] text-[#1677ff] underline disabled:cursor-default disabled:text-[#bfbfbf]"
        >
          {t("clearAll")}
        </button>
      </div>

      <Divider className="mt-3 mb-4" />

      <Space orientation="vertical" size={12} className="w-full">
        <Text strong className="text-sm">
          {t("category")}
        </Text>
        <Space orientation="vertical" size={10} className="w-full">
          {CATEGORIES.map((cat) => (
            <div
              key={cat}
              className="flex items-center justify-between gap-2"
            >
              <Checkbox
                checked={selectedCategories.includes(cat)}
                onChange={(e) => onToggleCategory(cat, e.target.checked)}
              >
                {CATEGORY_LABELS[cat]}
              </Checkbox>
              <Text type="secondary" className="text-[13px]">
                {categoryCounts[cat]}
              </Text>
            </div>
          ))}
        </Space>
      </Space>

      <Divider className="my-4" />

      <Space orientation="vertical" size={12} className="w-full">
        <Text strong className="text-sm">
          {t("priceRange")}
        </Text>
        <div className="px-1">
          <Slider
            range
            min={0}
            max={maxPrice}
            step={10}
            value={priceRange}
            onChange={(value) => onPriceRangeChange(value as [number, number])}
          />
          <div className="flex items-center justify-between text-[13px] text-slate-500">
            <span>${priceRange[0].toLocaleString()}</span>
            <span>${priceRange[1].toLocaleString()}</span>
          </div>
        </div>
      </Space>

      <Divider className="my-4" />

      <Space orientation="vertical" size={12} className="w-full">
        <Text strong className="text-sm">
          {t("availability")}
        </Text>
        <div className="flex items-center justify-between gap-2">
          <Checkbox
            checked={inStockOnly}
            onChange={(e) => onInStockOnlyChange(e.target.checked)}
          >
            {t("inStockOnly")}
          </Checkbox>
          <Text type="secondary" className="text-[13px]">
            {inStockCount}
          </Text>
        </div>
      </Space>

      <Divider className="my-4" />

      <Space orientation="vertical" size={12} className="w-full">
        <Text strong className="text-sm">
          {t("sortByPrice")}
        </Text>
        <Radio.Group
          value={priceSort}
          onChange={(e) => onPriceSortChange(e.target.value as PriceSortOrder)}
        >
          <Space orientation="vertical" size={10}>
            <Radio value="default">{t("sortDefault")}</Radio>
            <Radio value="asc">{t("sortPriceAsc")}</Radio>
            <Radio value="desc">{t("sortPriceDesc")}</Radio>
          </Space>
        </Radio.Group>
      </Space>
    </div>
  );
}
