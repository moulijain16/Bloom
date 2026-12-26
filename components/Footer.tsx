import Link from "next/link";

// Minimal editorial footer with brand note, category links, and studio contact details.
export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-[#B08D57]/45 bg-[#FAF7F2] text-[#222222]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="font-serif text-2xl tracking-tight text-[#222222] transition-colors hover:text-[#6B1E2E]"
            >
              Bloom
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#5C5752]">
              Thoughtfully tailored kurtis, dresses, tops, and sarees in natural
              weaves designed for everyday ease.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
              <li>
                <Link
                  href="/shop?category=Kurtis"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  Kurtis
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Dresses"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  Dresses
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Tops"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  Tops
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=Sarees"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  Sarees
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
              House
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  My Orders
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="transition-colors hover:text-[#6B1E2E]"
                >
                  Our Craft
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
              Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
              <li>studio@bloomatelier.com</li>
              <li>14 Kala Ghoda Lane, Mumbai</li>
              <li>Mon – Sat, 10:00 – 19:00</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#B08D57]/45 pt-8 text-xs text-[#6E6860] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Bloom. All rights reserved.</p>
          <p>Handwoven textiles &amp; small-batch womenswear.</p>
        </div>
      </div>
    </footer>
  );
}
