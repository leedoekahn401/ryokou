"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button, Card, Space, Tag, Typography } from "antd";
import { LinkOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useTranslations } from "next-intl";
import { CATEGORY_LABELS } from "@/lib/data";

type ProductDef = import("@/lib/data").ProductDef;

const { Paragraph, Text } = Typography;

interface ProductCardProps {
  product: ProductDef;
  onAddToOrder?: (product: ProductDef) => void;
}

export function ProductCard({ product, onAddToOrder }: ProductCardProps) {
  const t = useTranslations("ProductList");
  const router = useRouter();

  return (
    <Card
      title={product.name}
      extra={<Tag color="navy">{CATEGORY_LABELS[product.category]}</Tag>}
      onClick={() => router.push(`/product-list/product-info?id=${product.id}`)}
      className="flex h-full cursor-pointer flex-col transition-colors duration-200 hover:border-[navy]"
      styles={{
        header: {
          backgroundColor: "navy",
          color: "white",
          borderColor: "navy",
        },
        body: {
          display: "flex",
          flexDirection: "column",
          flex: 1,
        },
      }}
    >
      <div className="relative mb-3 h-40 overflow-hidden rounded-md bg-slate-50">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-contain p-2"
        />
      </div>
      <Space orientation="vertical" size="small" className="w-full">
        <div className="flex items-center justify-between gap-2">
          <Text type="secondary">{product.code}</Text>
          <Tag color={product.inStock ? "green" : "default"}>
            {product.inStock ? t("inStock") : t("outOfStock")}
          </Tag>
        </div>
        <Text strong className="text-base">
          ${product.price.toLocaleString()}
        </Text>
        <Paragraph className="mb-0">{product.description}</Paragraph>
      </Space>
      <div
        className="mt-auto flex items-center gap-2 pt-4"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          type="primary"
          icon={<ShoppingCartOutlined />}
          disabled={!product.inStock}
          onClick={() => onAddToOrder?.(product)}
          className="flex-1"
        >
          {t("addToOrder")}
        </Button>
        <Button
          type="default"
          icon={<LinkOutlined />}
          href="https://google.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("viewDetails")}
        </Button>
      </div >
    </Card >
  );
}
