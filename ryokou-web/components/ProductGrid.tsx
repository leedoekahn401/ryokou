"use client";

import React from "react";
import { Col, Empty, Row } from "antd";
import { ProductCard } from "@/components/ProductCard";

type ProductDef = import("@/lib/data").ProductDef;

interface ProductGridProps {
  products: ProductDef[];
}

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return <Empty />;
  }

  return (
    <Row gutter={[16, 16]}>
      {products.map((item) => (
        <Col key={item.id} xs={24} sm={12} xl={8}>
          <ProductCard product={item} />
        </Col>
      ))}
    </Row>
  );
}
