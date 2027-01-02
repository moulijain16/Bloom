// import Link from "next/link";

// export default function Footer() {
//   return (
//     <footer
//       id="contact"
//       className="border-t border-[#B08D57]/45 bg-[#FAF7F2] text-[#222222]"
//     >
//       <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
//         <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-5">
//           <div className="sm:col-span-2 lg:col-span-1">
//             <Link
//               href="/"
//               className="font-serif text-2xl tracking-tight text-[#222222] transition-colors hover:text-[#6B1E2E]"
//             >
//               Bloom
//             </Link>
//             <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#5C5752]">
//               Thoughtfully tailored kurtis, dresses, tops, and sarees in natural
//               weaves designed for everyday ease.
//             </p>
//           </div>

//           <div>
//             <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
//               Shop
//             </h3>
//             <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
//               <li>
//                 <Link href="/shop" className="transition-colors hover:text-[#6B1E2E]">
//                   All pieces
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/shop?category=Kurtis"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Kurtis
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/shop?category=Dresses"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Dresses
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/shop?category=Tops"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Tops
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/shop?category=Sarees"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Sarees
//                 </Link>
//               </li>
//             </ul>
//           </div>

//           <div>
//             <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
//               Help
//             </h3>
//             <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
//               <li>
//                 <Link
//                   href="/shipping"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Shipping
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/returns"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Returns &amp; exchanges
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/faq"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   FAQ
//                 </Link>
//               </li>
//               <li>
//                 <Link
//                   href="/privacy"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   Privacy
//                 </Link>
//               </li>
//             </ul>
//           </div>

//           <div>
//             <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
//               About
//             </h3>
//             <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
//               <li>
//                 <Link href="/about" className="transition-colors hover:text-[#6B1E2E]">
//                   Our story
//                 </Link>
//               </li>
//               <li>
//                 <Link href="/orders" className="transition-colors hover:text-[#6B1E2E]">
//                   My orders
//                 </Link>
//               </li>
//             </ul>
//           </div>

//           <div>
//             <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
//               Contact
//             </h3>
//             <ul className="mt-4 space-y-2.5 text-sm text-[#5C5752]">
//               <li>
//                 <Link href="/contact" className="transition-colors hover:text-[#6B1E2E]">
//                   Contact the studio
//                 </Link>
//               </li>
//               <li>
//                 <a
//                   href="mailto:studio@bloomatelier.com"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   studio@bloomatelier.com
//                 </a>
//               </li>
//               <li>
//                 <a
//                   href="tel:+912248902180"
//                   className="transition-colors hover:text-[#6B1E2E]"
//                 >
//                   +91 22 4890 2180
//                 </a>
//               </li>
//               <li>14 Kala Ghoda Lane, Mumbai</li>
//               <li>Mon – Sat, 10:00 am – 7:00 pm</li>
//             </ul>
//           </div>
//         </div>

//         <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#B08D57]/45 pt-8 text-xs text-[#6E6860] sm:flex-row sm:items-center">
//           <p>&copy; {new Date().getFullYear()} Bloom. All rights reserved.</p>
//           <p>Handwoven textiles &amp; small-batch womenswear.</p>
//         </div>
//       </div>
//     </footer>
//   );
// }



import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-[#F1EADF] px-6 py-12 text-[#6B1E2E] sm:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Main Footer */}
        <div className="flex flex-col justify-between gap-12 lg:flex-row lg:gap-16">

          {/* Brand Section */}
          <div className="max-w-sm lg:w-[28%]">
            <Link
              href="/"
              className="font-serif text-5xl tracking-tight text-[#6B1E2E] sm:text-6xl"
            >
              Bloom
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-[#6B1E2E]">
              Timeless Indian wear. Thoughtfully crafted for everyday elegance.
            </p>

            {/* Only three social icons */}
            <div className="mt-6 flex gap-3">

              {/* LinkedIn */}
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#6B1E2E]/50 transition-all hover:bg-[#6B1E2E] hover:text-[#FAF7F2]"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                  stroke="currentColor" strokeWidth="1.7"
                  strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 9v11M5 4v.1M10 20V9h4v2c3-4 6-2 6 2v7M10 13h4" />
                </svg>
              </a>

              {/* GitHub */}
              <a
                href="https://github.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#6B1E2E]/50 transition-all hover:bg-[#6B1E2E] hover:text-[#FAF7F2]"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                  stroke="currentColor" strokeWidth="1.7"
                  strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 19c-5 2-5-2-7-2m14 5v-4c0-1-1-2-1-2 4 0 6-2 6-6 0-2-1-3-2-4 0-1 0-3-1-4-2 0-3 1-4 1-2-1-4-1-6 0-1 0-2-1-4-1-1 1-1 3-1 4-1 1-2 2-2 4 0 4 2 6 6 6 0 0-1 1-1 2v4" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#6B1E2E]/50 transition-all hover:bg-[#6B1E2E] hover:text-[#FAF7F2]"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                  stroke="currentColor" strokeWidth="1.7"
                  strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 5h16v14H4Zm6 4 6 3-6 3Z" />
                </svg>
              </a>

            </div>
          </div>

          {/* Navigation */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-10 sm:gap-16 lg:w-[55%] lg:grid-cols-2"
          >

            {/* Explore */}
            <div>
              <h2 className="mb-6 font-mono text-xl font-bold tracking-wide text-[#6B1E2E]">
                Explore
              </h2>

              <div className="flex flex-col items-start gap-3 text-sm">
                <Link className="footer-link" href="/shop">New Arrivals</Link>
                <Link className="footer-link" href="/shop?category=Kurtis">Kurtis</Link>
                <Link className="footer-link" href="/shop?category=Dresses">Dresses</Link>
                <Link className="footer-link" href="/shop?category=Tops">Tops</Link>
                <Link className="footer-link" href="/shop?category=Sarees">Sarees</Link>
              </div>
            </div>

            {/* Customer Care */}
            <div>
              <h2 className="mb-6 font-mono text-xl font-semibold tracking-wide text-[#6B1E2E]">
                Customer Care
              </h2>

              <div className="flex flex-col items-start gap-3 text-sm">
                <Link className="footer-link" href="/contact">Contact Us</Link>
                <Link className="footer-link" href="/shipping">Shipping &amp; Delivery</Link>
                <Link className="footer-link" href="/returns">Returns &amp; Exchanges</Link>
                <Link className="footer-link" href="/faq">FAQ</Link>
                <Link className="footer-link" href="/orders">Track Your Order</Link>
              </div>
            </div>

          </nav>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 flex flex-col items-start justify-between gap-5 border-t border-[#6B1E2E]/20 pt-7 text-xs sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Bloom. All rights reserved.</p>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link className="footer-link" href="/privacy">
              Privacy Policy
            </Link>
            <Link className="footer-link" href="/shipping">
              Shipping Policy
            </Link>
          </div>
        </div>

      </div>

      
    </footer>
  );
}
