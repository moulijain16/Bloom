import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import ProductCard from "@/components/ProductCard";
import { resolveImage } from "@/data/resolveImage";
import { getStorefrontProducts } from "@/lib/products";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Handwoven Indian Clothing",
  "Explore Bloom's small seasonal collections of handwoven kurtis, dresses, tops and sarees.",
  "/"
);

const CATEGORIES = [
  {
    name: "Kurtis",
    subtitle: "Chanderi, mulmul & linen",
    image: "/images/categories/kurtis",
  },
  {
    name: "Dresses",
    subtitle: "Relaxed midis & wraps",
    image: "/images/categories/dresses",
  },
  {
    name: "Tops",
    subtitle: "Tailored everyday silhouettes",
    image: "/images/categories/tops",
  },
  {
    name: "Sarees",
    subtitle: "Organza, Maheshwari & khadi",
    image: "/images/categories/sarees",
  },
] as const;

// Home page featuring the editorial hero banner, category showcase, brand note, and New Arrivals grid.
export default async function HomePage() {
  const heroImage = resolveImage("/images/hero");
  const categories = CATEGORIES.map((category) => ({
    ...category,
    resolvedImage: resolveImage(category.image),
  }));
  const products = (await getStorefrontProducts()).filter(
    (product) => product.isNew
  );

  return (
    <div>
      {/* Hero Banner */}
      <section className="mx-auto max-w-7xl bg-[#F2EADF] px-4 pb-16 pt-10 sm:px-6 lg:px-10 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#6B1E2E]">
              Seasonal Edit
            </p>
            <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#6B1E2E] sm:text-5xl lg:text-[54px]">
              Quietly tailored for everyday ease.
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#6B1E2E] sm:text-lg lg:max-w-sm lg:text-[17px]">
              Natural cotton, washed linen, and handwoven silk-blends cut in
              clean silhouettes that move effortlessly from morning light to
              evening gatherings.
            </p>
            <div className="mt-8 flex items-center gap-6">
              <Link
                href="/shop"
                className="inline-flex min-h-11 items-center gap-3 rounded-[2px] bg-[#6B1E2E] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors duration-300 hover:bg-[#541623] lg:min-h-0"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="#categories"
                className="inline-flex min-h-11 items-center  border-[#6B1E2E]  text-xs uppercase tracking-[0.16em] text-[#222222] transition-colors hover:border-[#6B1E2E] hover:text-[#6B1E2E] lg:min-h-0"
              >
                View Categories
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#E5E4E0] sm:aspect-[5/4] lg:aspect-[6/5]">
              <EditorialImage
                src={heroImage}
                alt="Bloom seasonal womenswear lookbook"
                label="Editorial Lookbook"
                sizes="(max-width: 1024px) 100vw, 58vw"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section
        id="categories"
        className="border-t border-[#6B1E2E]/45 bg-[#F1EADF] py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
                Browse By Form
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#6B1E2E] sm:text-4xl">
                Shop by Category
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#6B1E2E]">
              Four core wardrobes built around breathable Indian weaves and
              considered tailoring.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-12 lg:grid-cols-4 lg:gap-8">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/shop?category=${encodeURIComponent(category.name)}`}
                className="group block"
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#E5E4E0]">
                  <EditorialImage
                    src={category.resolvedImage}
                    alt={category.name}
                    label={category.name}
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3.5 flex items-center justify-between border-b border-[#6b1e2e]/45 pb-2.5 transition-colors duration-300 group-hover:border-[#6B1E2E]">
                  <div>
                    <h3 className="font-serif text-xl font-normal text-[#222222] transition-colors group-hover:text-[#6B1E2E]">
                      {category.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B1E2E]">
                      {category.subtitle}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-[#5C5752] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#6B1E2E]"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial About Note */}
      <section
        id="about"
        className="border-t border-[#6b1e2e]/45 bg-[#F1EADF] py-14 sm:py-16 lg:py-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
              The Atelier
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal leading-snug text-[#6b1e2e] sm:text-3xl">
              Woven slowly, finished cleanly.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#6B1E2E] sm:text-base lg:col-span-7">
            Each Bloom garment begins with undyed yarns, regional handlooms,
            and unhurried pattern work. Rather than chasing fast seasonal
            cycles, we release focused editions meant to be worn, re-styled,
            and kept for years.
          </p>
        </div>
      </section>

      {/* New Arrivals Grid */}
      <section
        id="new-arrivals"
        className="border-t border-[#6B1E2E]/45 bg-[#F1EADF] py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between border-b border-[#6B1E2E]/45 pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
                Just Landed
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#6B1E2E] sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <span className="text-xs uppercase tracking-[0.16em] text-[#6B1E2E]">
              {products.length} Pieces
            </span>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-12 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
