import PolicyPage from "@/components/PolicyPage";

export default function ReturnsPage() {
  return (
    <PolicyPage
      title="Returns and exchanges"
      sections={[
        {
          heading: "A 7-day window",
          paragraphs: [
            "You may request a return or exchange within 7 days of delivery. Please contact us at studio@bloomatelier.com with your order number and the reason for your request.",
          ],
        },
        {
          heading: "Condition of the piece",
          paragraphs: [
            "Items should be unworn, unwashed, and returned with their original tags and packaging. Please keep the parcel safe until we confirm the return arrangements.",
          ],
        },
        {
          heading: "Exchanges and refunds",
          paragraphs: [
            "Exchanges depend on availability of the requested size or colour. Once an approved return reaches us and is checked, we’ll be in touch about the next step. Return shipping arrangements are confirmed with you when the request is approved.",
          ],
        },
      ]}
    />
  );
}
