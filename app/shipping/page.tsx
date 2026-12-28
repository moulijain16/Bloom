import PolicyPage from "@/components/PolicyPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Shipping Information",
  "Bloom shipping timelines, delivery coverage and shipping charges across India.",
  "/shipping"
);

export default function ShippingPage() {
  return (
    <PolicyPage
      title="Shipping information"
      sections={[
        {
          heading: "Preparing your order",
          paragraphs: [
            "We usually prepare orders within 1 to 3 business days. Each piece is checked and packed before it leaves our studio.",
          ],
        },
        {
          heading: "Delivery across India",
          paragraphs: [
            "Most parcels arrive 4 to 8 working days after dispatch. Delivery times can vary by location, courier schedules, and public holidays.",
            "Shipping is free on orders above Rs. 1,999. A Rs. 99 shipping charge applies to smaller orders.",
          ],
        },
        {
          heading: "Need a hand?",
          paragraphs: [
            "If your parcel seems delayed or your address needs an update, contact us at studio@bloomatelier.com with your order number. We’ll help you check on it.",
          ],
        },
      ]}
    />
  );
}
