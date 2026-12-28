import type { ReturnRequestType, ReturnStatus } from "@/lib/supabase/database.types";

const RETURN_STEPS: Record<ReturnRequestType, readonly ReturnStatus[]> = {
  return: ["requested", "approved", "picked_up", "received", "refunded"],
  exchange: [
    "requested",
    "approved",
    "picked_up",
    "new_item_shipped",
    "completed",
  ],
};

function statusLabel(status: ReturnStatus) {
  return status
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ReturnProgress({
  type,
  status,
}: {
  type: ReturnRequestType;
  status: ReturnStatus;
}) {
  const steps = RETURN_STEPS[type];
  const currentStep = steps.indexOf(status);
  const progressWidth =
    currentStep < 0 ? "0%" : `${(currentStep / (steps.length - 1)) * 75}%`;

  return (
    <div className="relative mt-5" aria-label={`Request status: ${statusLabel(status)}`}>
      <div className="absolute left-[12.5%] right-[12.5%] top-2.5 h-px bg-[#D6CFC3]" />
      <div
        className="absolute left-[12.5%] top-2.5 h-px bg-[#6B1E2E]"
        style={{ width: progressWidth }}
      />
      <ol className="relative grid grid-cols-5">
        {steps.map((step, index) => (
          <li
            key={step}
            className="flex min-w-0 flex-col items-center gap-2 text-center"
          >
            <span
              className={`z-10 h-5 w-5 rounded-full border-2 ${
                index <= currentStep
                  ? "border-[#6B1E2E] bg-[#6B1E2E]"
                  : "border-[#B9B1A6] bg-[#F1EADF]"
              }`}
            />
            <span
              className={`text-[9px] leading-tight sm:text-[10px] ${
                index <= currentStep ? "text-[#6B1E2E]" : "text-[#6E6860]"
              }`}
            >
              {statusLabel(step)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
