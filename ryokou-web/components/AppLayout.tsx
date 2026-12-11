"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout, Menu } from "antd";
import { MailOutlined, PrinterOutlined } from "@ant-design/icons";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ChatbotPopup from "@/components/ChatbotPopup";
import { OrderDraftBar } from "@/components/OrderDraftBar";

const { Header, Content, Footer } = Layout;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useTranslations();

  const navItems = [
    {
      key: "/",
      label: <Link href="/">{t("Nav.home")}</Link>,
    },
    {
      key: "/product-list",
      label: <Link href="/product-list">{t("Nav.products")}</Link>,
    },
    {
      key: "/order-history",
      label: <Link href="/order-history">{t("Nav.orders")}</Link>,
    }
  ];

  return (
    <Layout className="min-h-screen">
      <Header className="flex items-center gap-3 border-b border-[#f0f0f0] bg-white px-4 sm:gap-6 sm:px-[50px]">
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/asset/logo.png"
            alt={t("Common.companyName")}
            width={439}
            height={91}
            priority
            className="h-7 w-auto sm:h-10"
          />
        </Link>
        <Menu
          theme="light"
          mode="horizontal"
          selectedKeys={[pathname]}
          items={navItems}
          className="min-w-12 flex-1 border-b-0"
        />
        <LanguageSwitcher />
      </Header>

      <Content className="flex flex-1 flex-col px-6 py-4">
        <div className="mx-auto w-full flex-1 rounded-lg bg-white p-6">
          {children}
          {pathname.startsWith("/product-list") && <OrderDraftBar />}
        </div>
      </Content>

      <Footer className="border-t border-[#f0f0f0] bg-white px-6 py-6">
        <div className="mx-auto flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-2">
            <Link href="/" className="flex shrink-0 items-center">
              <Image
                src="/asset/logo.png"
                alt={t("Common.companyName")}
                width={439}
                height={91}
                className="h-9 w-auto"
              />
            </Link>
            <p className="m-0 text-xs text-gray-500">
              {t("Footer.copyright", { year: new Date().getFullYear() })}
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm text-gray-700 sm:items-end">
            <div className="flex items-center gap-2">
              <PrinterOutlined className="text-gray-500" />
              <span className="font-medium">{t("Footer.faxLabel")}:</span>
              <span>{t("Footer.faxNumber")}</span>
            </div>
            <div className="flex items-center gap-2">
              <MailOutlined className="text-gray-500" />
              <span className="font-medium">{t("Footer.emailLabel")}:</span>
              <a
                href={`mailto:${t("Footer.emailAddress")}`}
                className="text-gray-700 hover:text-blue-600"
              >
                {t("Footer.emailAddress")}
              </a>
            </div>
          </div>
        </div>
      </Footer>

      <ChatbotPopup />
    </Layout>
  );
}
