"use client";

import React, { useMemo, useState } from "react";
import { Col, Row, Space } from "antd";
import { ProductFilter, type PriceSortOrder } from "@/components/ProductFilter";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductSearch, type SearchMode } from "@/components/ProductSearch";
import { PRODUCTS } from "@/lib/data";

type CategoryKey = import("@/lib/data").CategoryKey;

const MAX_PRICE = Math.max(...PRODUCTS.map((item) => item.price), 0);

export default function ProductListPage() {
  const [searchMode, setSearchMode] = useState<SearchMode>("keyword");
  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [submittedText, setSubmittedText] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSortOrder>("default");

  const searchFilteredProducts = useMemo(() => {
    if (searchMode === "text") {
      // Sentence search: match products whose name, code or keywords appear in the text.
      const text = submittedText.trim().toLowerCase();
      if (!text) return PRODUCTS;
      return PRODUCTS.filter((item) =>
        [item.name, item.code, ...item.keywords].some((term) =>
          text.includes(term.toLowerCase())
        )
      );
    }

    const query = search.trim().toLowerCase();
    if (!query) return PRODUCTS;
    return PRODUCTS.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.keywords.some((term) => term.toLowerCase().includes(query))
    );
  }, [searchMode, search, submittedText]);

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
      <ProductSearch
        mode={searchMode}
        onModeChange={setSearchMode}
        keyword={search}
        onKeywordChange={setSearch}
        text={searchText}
        onTextChange={setSearchText}
        onSearch={(text) => {
          if (searchMode === "text") setSubmittedText(text);
        }}
      />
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
