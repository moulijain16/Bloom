import Link from "next/link";
import { ChevronRight, Handshake, Leaf, Scissors } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Our Story",
  "Learn how Bloom works with handwoven Indian fabrics and makes clothing in thoughtful seasonal batches.",
  "/about"
);

const values = [
  {
    title: "Handcrafted",
    description:
      "We work with skilled makers whose hands know the rhythm of the loom, the drape of a weave, and the small details that make a garment feel considered.",
    Icon: Scissors,
  },
  {
    title: "Slow fashion",
    description:
      "Small seasonal batches let us make with intention, avoid excess, and give each fabric and silhouette room to be chosen for the long run.",
    Icon: Leaf,
  },
  {
    title: "Fair making",
    description:
      "We value lasting relationships with our craft partners and aim for thoughtful timelines, clear communication, and respect for the work behind every piece.",
    Icon: Handshake,
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
        >
          <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="text-[#222222]">About</span>
        </nav>

        <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
          Made with care, meant to be worn
        </h1>

        <div className="mt-8 max-w-3xl space-y-4 text-sm leading-relaxed text-[#5C5752] sm:text-base">
          <p>
            Bloom begins with the feel of Indian handwoven cloth: the gentle
            irregularity of a cotton weave, the weight of a border, the way
            natural fibres soften with time. We shape these fabrics into
            everyday pieces that leave their character visible.
          </p>
          <p>
            Rather than making far ahead, we work in small seasonal batches.
            That gives us time to choose each fabric thoughtfully, make in
            considered quantities, and bring you clothes designed to return to
            your wardrobe year after year.
          </p>
        </div>
      </section>

      <section className="border-y border-[#B08D57]/45 bg-[#F1EADF] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="text-xs uppercase tracking-[0.18em] text-[#6B1E2E]">
            What guides us
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-[#222222]">
            Three things we hold close
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3 md:gap-10">
            {values.map(({ title, description, Icon }) => (
              <article key={title} className="border-t border-[#B08D57]/55 pt-5">
                <Icon
                  className="h-6 w-6 text-[#6B1E2E]"
                  strokeWidth={1.35}
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-serif text-xl font-normal text-[#222222]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5752]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 sm:py-16 lg:px-10">
        <p className="font-serif text-2xl text-[#222222]">
          Clothes to live in, made with a little more thought.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
        >
          Shop now
        </Link>
      </section>
    </>
  );
}
