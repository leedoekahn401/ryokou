"use client";

import React, { useMemo, useState } from "react";
import { Col, Input, Row, Space, Typography } from "antd";
import { useTranslations } from "next-intl";
import { ProductFilter, type PriceSortOrder } from "@/components/ProductFilter";
import { ProductGrid } from "@/components/ProductGrid";
import { PRODUCTS } from "@/lib/data";

type CategoryKey = import("@/lib/data").CategoryKey;

const { Title } = Typography;

const MAX_PRICE = Math.max(...PRODUCTS.map((item) => item.price), 0);

export default function ProductListPage() {
  const t = useTranslations("ProductList");
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSortOrder>("default");

  const searchFilteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return PRODUCTS;
    return PRODUCTS.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
    );
  }, [search]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryKey, number> = {
      electrical: 0,
      fa: 0,
      hvac: 0,
    };
    for (const item of searchFilteredProducts) {
      counts[item.category] += 1;
    }
    return counts;
  }, [searchFilteredProducts]);

  const inStockCount = useMemo(
    () => searchFilteredProducts.filter((item) => item.inStock).length,
    [searchFilteredProducts]
  );

  const filteredProducts = useMemo(() => {
    const filtered = searchFilteredProducts.filter((item) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(item.category)
      ) {
        return false;
      }
      if (item.price < priceRange[0] || item.price > priceRange[1]) {
        return false;
      }
      if (inStockOnly && !item.inStock) {
        return false;
      }
      return true;
    });

    if (priceSort === "asc") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (priceSort === "desc") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [
    searchFilteredProducts,
    selectedCategories,
    priceRange,
    inStockOnly,
    priceSort,
  ]);

  const toggleCategory = (cat: CategoryKey, checked: boolean) => {
    setSelectedCategories((prev) =>
      checked ? [...prev, cat] : prev.filter((item) => item !== cat)
    );
  };

  return (
    <Space orientation="vertical" size="large" className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Title level={2} className="mb-0">
          {t("title")}
        </Title>
        <Input.Search
          allowClear
          size="large"
          placeholder={t("searchPlaceholder")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full min-w-[280px] max-w-[1000px] flex-1"
        />
      </div>
      <Row gutter={[24, 24]} align="top">
        <Col xs={24} md={7} lg={6}>
          <ProductFilter
            selectedCategories={selectedCategories}
            categoryCounts={categoryCounts}
            onToggleCategory={toggleCategory}
            priceRange={priceRange}
            maxPrice={MAX_PRICE}
            onPriceRangeChange={setPriceRange}
            inStockOnly={inStockOnly}
            inStockCount={inStockCount}
            onInStockOnlyChange={setInStockOnly}
            priceSort={priceSort}
            onPriceSortChange={setPriceSort}
            onClearAll={() => {
              setSelectedCategories([]);
              setPriceRange([0, MAX_PRICE]);
              setInStockOnly(false);
              setPriceSort("default");
            }}
          />
        </Col>

        <Col xs={24} md={17} lg={18}>
          <Space orientation="vertical" size="middle" className="w-full">
            <ProductGrid products={filteredProducts} />
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
