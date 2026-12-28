export type ProductCategory = "Kurtis" | "Dresses" | "Tops" | "Sarees";

export interface Product {
  id: string;
  databaseId?: string;
  name: string;
  slug: string;
  price: number;
  category: ProductCategory;
  sizes: string[];
  colors: string[];
  colorHex?: Partial<Record<string, string>>;
  description: string;
  image: string | null;
  colorImages?: Partial<Record<string, string[]>>;
  stock?: number;
  isNew?: boolean;
}
