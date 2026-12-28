import OrdersList from "@/components/OrdersList";
import CustomerAccountLayout from "@/components/CustomerAccountLayout";
import { getOrdersForCurrentUser } from "@/lib/orders/read";

export default async function OrdersPage() {
  const orders = await getOrdersForCurrentUser();
  return (
    <CustomerAccountLayout active="orders">
      <OrdersList orders={orders} />
    </CustomerAccountLayout>
  );
}
