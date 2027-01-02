import ReturnRequestCard from "@/components/ReturnRequestCard";
import { getAllAdminReturnRequests } from "@/lib/orders/returns";

export default async function AdminReturnsPage() {
  const requests = await getAllAdminReturnRequests();

  return (
    <section>
      <div className="border-b border-[#6B1E2E]/45 pb-5">
        <h1 className="font-serif text-3xl font-normal tracking-tight text-[#6B1E2E]">
          Return requests
        </h1>
        <p className="mt-2 text-sm text-[#6B1E2E]">
          Review returns and exchanges and move requests through their next step.
        </p>
      </div>
      {requests.length === 0 ? (
        <p className="mt-6 border border-[#6B1E2E]/35 bg-[#F2EADF] px-4 py-6 text-sm text-[#6B1E2E]">
          There are no return or exchange requests yet.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => (
            <ReturnRequestCard
              key={request.id}
              request={request}
              admin
            />
          ))}
        </div>
      )}
    </section>
  );
}
