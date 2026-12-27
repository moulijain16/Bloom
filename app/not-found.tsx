import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
        404 · Page not found
      </p>
      <h1 className="mt-4 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        This page has wandered off
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5C5752]">
        The address may have changed, or there may be nothing here. Let’s take
        you back to Bloom.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
      >
        Back to home
      </Link>
    </div>
  );
}
