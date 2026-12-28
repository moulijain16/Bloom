import type { OrderView } from "@/data/orderView";

const ORDER_STEPS = ["placed", "packed", "shipped", "delivered"] as const;

export default function OrderProgress({
  status,
}: {
  status: OrderView["status"];
}) {
  if (status === "cancelled") {
    return (
      <p className="mt-5 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E]/10 px-4 text-sm font-medium text-[#6B1E2E]">
        Cancelled
      </p>
    );
  }

  const currentStep = ORDER_STEPS.indexOf(status);
  const progressWidth = `${(Math.max(currentStep, 0) / (ORDER_STEPS.length - 1)) * 75}%`;

  return (
    <div className="relative mt-6" aria-label={`Order progress: ${status}`}>
      <div className="absolute left-[12.5%] right-[12.5%] top-2.5 h-px bg-[#D6CFC3]" />
      <div
        className="absolute left-[12.5%] top-2.5 h-px bg-[#6B1E2E]"
        style={{ width: progressWidth }}
      />
      <ol className="relative grid grid-cols-4">
        {ORDER_STEPS.map((step, index) => {
          const complete = index <= currentStep;
          return (
            <li
              key={step}
              className="flex min-w-0 flex-col items-center gap-2 text-center"
            >
              <span
                className={`z-10 h-5 w-5 rounded-full border-2 ${
                  complete
                    ? "border-[#6B1E2E] bg-[#6B1E2E]"
                    : "border-[#B9B1A6] bg-[#F1EADF]"
                }`}
              />
              <span
                className={`text-[10px] uppercase tracking-[0.08em] sm:text-xs ${
                  complete ? "text-[#6B1E2E]" : "text-[#6E6860]"
                }`}
              >
                {step[0].toUpperCase() + step.slice(1)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
