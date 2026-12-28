import CustomerAccountLayout from "@/components/CustomerAccountLayout";
import ReturnRequestCard from "@/components/ReturnRequestCard";
import { getReturnRequestsForCurrentUser } from "@/lib/orders/returns";

export default async function ReturnsPage() {
  const requests = await getReturnRequestsForCurrentUser();

  return (
    <CustomerAccountLayout active="returns">
      <section>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
          Return Requests
        </h1>
        {requests.length === 0 ? (
          <div className="mt-6 border border-[#B08D57]/45 bg-[#F1EADF] p-6">
            <p className="font-serif text-xl text-[#222222]">
              No return or exchange requests
            </p>
            <p className="mt-2 text-sm text-[#5C5752]">
              Requests for delivered orders will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {requests.map((request) => (
              <ReturnRequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </section>
    </CustomerAccountLayout>
  );
}
