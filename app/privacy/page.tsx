import PolicyPage from "@/components/PolicyPage";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata(
  "Privacy Policy",
  "Read how Bloom's demo storefront handles account, order and contact details.",
  "/privacy"
);

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy"
      sections={[
        {
          heading: "Information you enter",
          paragraphs: [
            "Checkout details are used to prepare your order. This demo stores cart and order information in local storage in your browser; it does not send orders to a server.",
          ],
        },
        {
          heading: "Contact and payment",
          paragraphs: [
            "The contact form is a demonstration and does not transmit your message. The card or UPI option is also a demo; no payment details are requested or processed.",
          ],
        },
        {
          heading: "Your choices",
          paragraphs: [
            "You can clear saved Bloom data by clearing this site’s local storage in your browser. For questions about this sample policy, write to studio@bloomatelier.com.",
          ],
        },
      ]}
    />
  );
}
