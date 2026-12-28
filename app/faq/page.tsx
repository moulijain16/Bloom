import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Frequently Asked Questions",
  "Find answers about Bloom orders, delivery, shipping, returns and payment.",
  "/faq"
);

const questions = [
  {
    question: "How long does delivery take?",
    answer:
      "Most parcels arrive 4 to 8 working days after dispatch. Preparing an order usually takes 1 to 3 business days.",
  },
  {
    question: "How much is shipping?",
    answer:
      "Shipping is free on orders above Rs. 1,999. Orders at or below Rs. 1,999 have a Rs. 99 shipping charge.",
  },
  {
    question: "Can I return or exchange an item?",
    answer:
      "Please contact us within 7 days of delivery. Items should be unworn, unwashed, and have their original tags and packaging. Exchanges depend on availability.",
  },
  {
    question: "What payment methods are available?",
    answer:
      "This demo checkout offers cash on delivery and a card or UPI demo option. The demo option does not collect card details or charge money.",
  },
  {
    question: "How do I choose a size?",
    answer:
      "Check the size options on the product page and choose the fit you usually prefer. If you’re unsure, contact the studio with the piece you have in mind.",
  },
  {
    question: "How should I care for handwoven fabrics?",
    answer:
      "Follow the care instructions on the garment label. When in doubt, use a gentle wash and dry naturally away from strong direct sun.",
  },
  {
    question: "Will every piece look exactly the same?",
    answer:
      "Small variations in handwoven fabric are part of the making process. They are natural signs of the weave, not defects.",
  },
  {
    question: "How can I reach the studio?",
    answer:
      "Write to studio@bloomatelier.com or call +91 22 4890 2180, Monday to Saturday, 10:00 am to 7:00 pm.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">FAQ</span>
      </nav>
      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        Frequently asked questions
      </h1>
      <div className="mt-8 max-w-4xl divide-y divide-[#B08D57]/45 border-y border-[#B08D57]/45">
        {questions.map(({ question, answer }, index) => (
          <details
            key={question}
            className={`group px-5 py-5 sm:px-8 ${
              index % 2 === 1 ? "bg-[#F1EADF]" : ""
            }`}
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center font-serif text-lg text-[#222222] marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1E2E] lg:block lg:min-h-0">
              <span className="flex items-center justify-between gap-4">
                {question}
                <span
                  aria-hidden="true"
                  className="font-sans text-xl text-[#6B1E2E] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5C5752]">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
