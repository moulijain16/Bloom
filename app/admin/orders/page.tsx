import AdminOrdersTable from "@/components/AdminOrdersTable";
import { getAdminOrderSummaries } from "@/lib/orders/admin";

export default async function AdminOrdersPage() {
  const orders = await getAdminOrderSummaries();
  return <AdminOrdersTable orders={orders} />;
}
