import ReturnRequestCard from "@/components/ReturnRequestCard";
import { getAllAdminReturnRequests } from "@/lib/orders/returns";

export default async function AdminReturnsPage() {
  const requests = await getAllAdminReturnRequests();

  return (
    <section>
      <div className="border-b border-[#B08D57]/45 pb-5">
        <h1 className="font-serif text-3xl font-normal tracking-tight text-[#222222]">
          Return requests
        </h1>
        <p className="mt-2 text-sm text-[#5C5752]">
          Review returns and exchanges and move requests through their next step.
        </p>
      </div>
      {requests.length === 0 ? (
        <p className="mt-6 border border-[#B08D57]/35 bg-[#F1EADF] px-4 py-6 text-sm text-[#5C5752]">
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
