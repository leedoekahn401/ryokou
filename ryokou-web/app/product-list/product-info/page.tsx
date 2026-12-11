"use client";

import React, { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Button,
  Card,
  Col,
  Descriptions,
  InputNumber,
  Result,
  Row,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  ArrowLeftOutlined,
  CloseOutlined,
  LinkOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { useTranslations } from "next-intl";
import { CATEGORY_LABELS, PRODUCTS } from "@/lib/data";
import { useOrderDraft } from "@/lib/orderDraft";

const { Paragraph, Text, Title } = Typography;

// At or below this quantity the stock badge turns into a low-stock warning.
const LOW_STOCK_THRESHOLD = 10;

export default function ProductInfoPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const t = useTranslations("ProductInfo");
  const { id } = use(searchParams);
  const product = PRODUCTS.find((item) => item.id === id);
  const [qty, setQty] = useState(1);
  const draft = useOrderDraft();

  if (!product) {
    return (
      <Result
        status="404"
        title={t("notFoundTitle")}
        subTitle={t("notFoundDescription")}
        extra={
          <Link href="/product-list">
            <Button type="primary" icon={<ArrowLeftOutlined />}>
              {t("backToList")}
            </Button>
          </Link>
        }
      />
    );
  }

  const outOfStock = !product.inStock || product.stockQuantity === 0;
  const inDraft = draft.lines.find((l) => l.product.id === product.id);
  // Stock not yet in the draft; the draft can never hold more than is in stock.
  const remaining = product.stockQuantity - (inDraft?.qty ?? 0);
  const canAdd = !outOfStock && remaining > 0;
  const stock = outOfStock
    ? { color: "red", text: t("outOfStock") }
    : product.stockQuantity <= LOW_STOCK_THRESHOLD
      ? {
          color: "orange",
          text: t("lowStock", { qty: product.stockQuantity, unit: product.unit }),
        }
      : {
          color: "green",
          text: t("inStock", { qty: product.stockQuantity, unit: product.unit }),
        };

  return (
    <Space orientation="vertical" size="large" className="mx-auto w-full max-w-5xl">
      <Link href="/product-list">
        <Button type="link" icon={<ArrowLeftOutlined />} className="px-0">
          {t("backToList")}
        </Button>
      </Link>

      <Row gutter={[32, 24]}>
        <Col xs={24} md={10}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#f0f0f0] bg-slate-50">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
              className={`object-contain p-4 ${outOfStock ? "opacity-55 grayscale" : ""}`}
            />
          </div>
        </Col>

        <Col xs={24} md={14}>
          <Space orientation="vertical" size="middle" className="w-full">
            <Space size="small" wrap>
              <Tag>
                {t("sku")}: {product.code}
              </Tag>
              <Tag color="navy">{CATEGORY_LABELS[product.category]}</Tag>
            </Space>

            <div>
              <Title level={2} className="mb-1!">
                {product.name}
              </Title>
              <Text type="secondary">
                {t("manufacturer")}: <Text strong>{product.manufacturer}</Text>
              </Text>
            </div>

            <div>
              <Text strong className="text-3xl">
                ${product.price.toLocaleString()}
              </Text>
              <Text type="secondary" className="ml-2">
                {t("perUnit", { unit: product.unit })}
              </Text>
            </div>

            <div>
              <Tag color={stock.color} className="px-3 py-1 text-sm">
                {stock.text}
              </Tag>
              <Paragraph type="secondary" className="mt-1 mb-0 text-xs">
                {t("stockNote")}
              </Paragraph>
            </div>

            <div>
              <Title level={5} className="mb-1!">
                {t("overview")}
              </Title>
              <Paragraph className="mb-0">{product.overview}</Paragraph>
            </div>

            <Space size="middle" wrap>
              <InputNumber
                aria-label={t("quantity")}
                min={1}
                max={Math.max(remaining, 1)}
                value={Math.min(qty, Math.max(remaining, 1))}
                onChange={(value) => setQty(value ?? 1)}
                disabled={!canAdd}
                size="large"
                className="w-24"
              />
              <Button
                type="primary"
                size="large"
                icon={<ShoppingCartOutlined />}
                disabled={!canAdd}
                onClick={() => {
                  draft.add(product, Math.min(qty, remaining));
                  setQty(1);
                }}
              >
                {outOfStock ? t("cannotOrder") : t("addToOrder")}
              </Button>
              {inDraft && (
                <Button
                  danger
                  size="large"
                  icon={<CloseOutlined />}
                  onClick={() => draft.remove(product.id)}
                >
                  {t("removeFromOrder", { qty: inDraft.qty })}
                </Button>
              )}
              <Button
                size="large"
                icon={<LinkOutlined />}
                href={product.manufacturerUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("manufacturerSite")}
              </Button>
            </Space>
            {inDraft && (
              <Text type="secondary">
                {remaining > 0
                  ? t("inOrder", { qty: inDraft.qty, unit: product.unit })
                  : t("maxReached")}
              </Text>
            )}
          </Space>
        </Col>
      </Row>

      <Card title={t("specs")}>
        <Descriptions
          bordered
          column={1}
          size="middle"
          styles={{ label: { width: "30%" } }}
          items={Object.entries(product.specs).map(([label, value]) => ({
            key: label,
            label,
            children: value,
          }))}
        />
      </Card>
    </Space>
  );
}
