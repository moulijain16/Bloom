import WishlistView from "@/components/WishlistView";
import { getStorefrontProducts } from "@/lib/products";

export default async function WishlistPage() {
  const products = await getStorefrontProducts();
  return <WishlistView products={products} />;
}
