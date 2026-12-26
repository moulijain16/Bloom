import WishlistView from "@/components/WishlistView";
import productsData from "@/data/products.json";
import { resolveImage } from "@/data/resolveImage";
import { Product, ProductCategory } from "@/data/types";

function isProductCategory(category: string): category is ProductCategory {
  return (
    category === "Kurtis" ||
    category === "Dresses" ||
    category === "Tops" ||
    category === "Sarees"
  );
}

const products: Product[] = productsData.map((product) => {
  if (!isProductCategory(product.category)) {
    throw new Error(`Unknown product category: ${product.category}`);
  }

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    category: product.category,
    sizes: product.sizes,
    colors: product.colors,
    description: product.description,
    image: product.image ? resolveImage(product.image) : null,
  };
});

export default function WishlistPage() {
  return <WishlistView products={products} />;
}
