import { redirect } from "next/navigation";

// There is no order list yet, so the "Orders" menu item goes straight to the order detail page.
export default function OrderListPage() {
  redirect("/order-list/order-info");
}
