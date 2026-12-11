"use client";

import React from "react";
import { Col, Empty, Row } from "antd";
import { ProductCard } from "@/components/ProductCard";
import { useOrderDraft } from "@/lib/orderDraft";

type ProductDef = import("@/lib/data").ProductDef;

interface ProductGridProps {
  products: ProductDef[];
}

export function ProductGrid({ products }: ProductGridProps) {
  const draft = useOrderDraft();

  if (products.length === 0) {
    return <Empty />;
  }

  return (
    <Row gutter={[16, 16]}>
      {products.map((item) => (
        <Col key={item.id} xs={24} sm={12} xl={8}>
          <ProductCard product={item} onAddToOrder={(product) => draft.add(product, 1)} />
        </Col>
      ))}
    </Row>
  );
}
