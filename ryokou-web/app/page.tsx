"use client";

import React from "react";
import Link from "next/link";
import { Button, Card, Col, Descriptions, Row, Steps, Tag, Typography } from "antd";
import {
    ApiOutlined,
    ClusterOutlined,
    CloudOutlined,
    HomeOutlined,
    PhoneOutlined,
    PrinterOutlined,
} from "@ant-design/icons";
import { useTranslations } from "next-intl";

const { Title, Paragraph, Text } = Typography;

const NEWS = [
    { date: "2026/12/01", key: "news1" },
    { date: "2026/11/25", key: "news2" },
    { date: "2026/11/10", key: "news3" },
] as const;

const CATEGORIES = [
    { key: "electrical", icon: <ApiOutlined /> },
    { key: "fa", icon: <ClusterOutlined /> },
    { key: "hvac", icon: <CloudOutlined /> },
    { key: "housing", icon: <HomeOutlined /> },
] as const;

const FEATURES = ["compare", "tracking"] as const;

const FLOW_STEPS = ["login", "search", "order", "confirm", "delivery"] as const;

const COMPANY_ROWS = ["name", "founded", "headOffice", "offices", "business", "group"] as const;

export default function Home() {
    const t = useTranslations("Home");

    return (
        <div className="flex flex-col gap-12">
            {/* Mục 1: Giới thiệu chính và sản phẩm nổi bật */}
            <section id="hero">
                <Row gutter={[32, 24]} align="middle">
                    <Col xs={24} lg={14}>
                        <Tag color="blue">{t("hero.badge")}</Tag>
                        <Title level={1} className="mt-3!">
                            {t("hero.title")}
                        </Title>
                        <div className="mt-6 flex flex-wrap gap-8">
                            <div>
                                <div className="text-3xl font-bold text-blue-600">{t("hero.stat1Value")}</div>
                                <Text type="secondary">{t("hero.stat1Label")}</Text>
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-blue-600">{t("hero.stat2Value")}</div>
                                <Text type="secondary">{t("hero.stat2Label")}</Text>
                            </div>
                        </div>
                    </Col>

                    <Col xs={24} lg={10}>
                        <Card title={t("hero.featuredTitle")}>
                            <Tag color="green">{t("hero.featuredBadge")}</Tag>
                            <Text code>AC-MI-PK80</Text>
                            <Title level={4} className="mt-3!">
                                {t("hero.featuredName")}
                            </Title>
                            <Paragraph type="secondary">{t("hero.featuredDescription")}</Paragraph>
                            <Link href="/login">
                                <Button type="primary">{t("hero.featuredCta")}</Button>
                            </Link>
                        </Card>
                    </Col>
                </Row>
            </section>

            {/* Mục 2 và 3: Tin tức và Lĩnh vực cung cấp, hai cột */}
            <Row gutter={[32, 48]}>
                {/* Mục 2: Tin tức */}
                <Col xs={24} lg={12}>
                    <section id="news">
                        <Title level={2}>{t("news.title")}</Title>
                        <ul className="m-0 list-none divide-y divide-[#f0f0f0] rounded-lg border border-[#f0f0f0] p-0">
                            {NEWS.map((item) => (
                                <li key={item.key} className="flex flex-wrap gap-x-4 px-6 py-3">
                                    <Text type="secondary" className="tabular-nums">
                                        {item.date}
                                    </Text>
                                    <a href="#">{t(`news.${item.key}`)}</a>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-3">
                            <a href="#">{t("news.viewAll")}</a>
                        </div>
                    </section>
                </Col>

                {/* Mục 3: Lĩnh vực cung cấp */}
                <Col xs={24} lg={12}>
                    <section id="categories">
                        <Title level={2}>{t("categories.title")}</Title>
                        <Row gutter={[16, 16]}>
                            {CATEGORIES.map(({ key, icon }) => (
                                <Col key={key} xs={24} sm={12}>
                                    <Card className="h-full">
                                        <div className="mb-2 text-2xl text-blue-600">{icon}</div>
                                        <Title level={5}>{t(`categories.${key}.name`)}</Title>
                                        <Text type="secondary">{t(`categories.${key}.items`)}</Text>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    </section>
                </Col>
            </Row>

            {/* Mục 4: Có thể làm gì trên website */}
            <section id="features">
                <Title level={2}>{t("features.title")}</Title>
                <Paragraph type="secondary">{t("features.subtitle")}</Paragraph>
                <Row gutter={[16, 16]}>
                    {FEATURES.map((key) => (
                        <Col key={key} xs={24} md={12}>
                            <Card className="h-full">
                                <Title level={4}>{t(`features.${key}.title`)}</Title>
                                <Paragraph className="mb-0!">{t(`features.${key}.description`)}</Paragraph>
                            </Card>
                        </Col>
                    ))}
                </Row>
            </section>

            {/* Mục 5: Quy trình đặt hàng */}
            <section id="flow">
                <Title level={2}>{t("flow.title")}</Title>
                <Steps
                    responsive
                    current={-1}
                    items={FLOW_STEPS.map((key) => ({
                        title: t(`flow.${key}.title`),
                        content: t(`flow.${key}.description`),
                    }))}
                />
            </section>

            {/* Mục 6: Thông tin chung */}
            <section id="company">
                <Title level={2}>{t("company.title")}</Title>
                <Descriptions
                    bordered
                    column={1}
                    items={COMPANY_ROWS.map((key) => ({
                        key,
                        label: t(`company.${key}.label`),
                        children: t(`company.${key}.value`),
                    }))}
                />
            </section>

            {/* Mục 7: Thông tin liên hệ */}
            <section id="contact">
            </section>
        </div>
    );
}
