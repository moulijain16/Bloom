import OrdersList from "@/components/OrdersList";
import { requireUser } from "@/lib/supabase/auth";

export default async function OrdersPage() {
  await requireUser("/orders");
  return <OrdersList />;
}
