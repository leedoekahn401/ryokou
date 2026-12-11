"use client";

import React, { useMemo, useRef, useState } from "react";
import { Col, Pagination, Row, Space } from "antd";
import { useTranslations } from "next-intl";
import { ProductFilter, type PriceSortOrder } from "@/components/ProductFilter";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductSearch, type SearchMode } from "@/components/ProductSearch";
import { PRODUCTS } from "@/lib/data";

type CategoryKey = import("@/lib/data").CategoryKey;

const MAX_PRICE = Math.max(...PRODUCTS.map((item) => item.price), 0);

const PAGE_SIZE_OPTIONS = [3, 6, 12];
const DEFAULT_PAGE_SIZE = 6;

export default function ProductListPage() {
  const t = useTranslations("ProductList");
  const gridTopRef = useRef<HTMLDivElement>(null);
  const [searchMode, setSearchMode] = useState<SearchMode>("keyword");
  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [submittedText, setSubmittedText] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<CategoryKey[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSortOrder>("default");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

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

  // Go back to the first page whenever the search, filters or sort change the results.
  const [prevFilteredProducts, setPrevFilteredProducts] = useState(filteredProducts);
  if (prevFilteredProducts !== filteredProducts) {
    setPrevFilteredProducts(filteredProducts);
    setPage(1);
  }

  const pagedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handlePageChange = (nextPage: number, nextPageSize: number) => {
    setPage(nextPageSize === pageSize ? nextPage : 1);
    setPageSize(nextPageSize);
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
          <div ref={gridTopRef} className="scroll-mt-4">
            <Space orientation="vertical" size="large" className="w-full">
              <ProductGrid products={pagedProducts} />
              {filteredProducts.length > 0 && (
                <Pagination
                  align="center"
                  current={page}
                  pageSize={pageSize}
                  total={filteredProducts.length}
                  onChange={handlePageChange}
                  showSizeChanger
                  pageSizeOptions={PAGE_SIZE_OPTIONS}
                  showTotal={(total, [start, end]) =>
                    t("paginationTotal", { start, end, total })
                  }
                  locale={{
                    items_per_page: t("perPage"),
                    prev_page: t("prevPage"),
                    next_page: t("nextPage"),
                  }}
                />
              )}
            </Space>
          </div>
        </Col>
      </Row>
    </Space>
  );
}
