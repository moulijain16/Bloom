import WishlistView from "@/components/WishlistView";
import CustomerAccountLayout from "@/components/CustomerAccountLayout";
import { getStorefrontProducts } from "@/lib/products";

export default async function WishlistPage() {
  const products = await getStorefrontProducts();
  return (
    <CustomerAccountLayout active="wishlist">
      <WishlistView products={products} />
    </CustomerAccountLayout>
  );
}
