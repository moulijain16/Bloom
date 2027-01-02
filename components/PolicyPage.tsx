import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PolicySection {
  heading: string;
  paragraphs: string[];
}

interface PolicyPageProps {
  title: string;
  sections: PolicySection[];
}

export default function PolicyPage({ title, sections }: PolicyPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6B1E2E]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#6B1E2E]">{title}</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#6B1E2E] sm:text-4xl">
        {title}
      </h1>

      <div className="mt-8 max-w-4xl divide-y divide-[#6B1E2E]/45 border-y border-[#6B1E2E]/45">
        {sections.map((section, index) => (
          <section
            key={section.heading}
            className={`px-5 py-6 sm:px-8 sm:py-8 ${
              index % 2 === 1 ? "bg-[#F2EADF]" : ""
            }`}
          >
            <h2 className="font-serif text-xl font-normal text-[#6B1E2E] sm:text-2xl">
              {section.heading}
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#6B1E2E]">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
