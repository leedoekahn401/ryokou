import { notFound } from "next/navigation";
import OrderInfo from "@/components/OrderInfo";
import { getOrder } from "@/lib/order-data";

// /order-list/order-info
// Later, take the order number from the URL and pass it to getOrder().
export default async function OrderInfoPage() {
  const order = await getOrder();
  if (!order) notFound();

  return <OrderInfo order={order} />;
}
