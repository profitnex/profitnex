import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "Refund Policy",
  description: "Review the Profitnex refund and cancellation rules for exchange orders and payout requests.",
};

const sections = [
  {
    title: "1. General Refund Position",
    paragraphs: [
      "Because Profitnex processes time-sensitive exchange requests and payment routing, completed transactions are generally not reversible once funds have been released, credited, or sent on-chain.",
      "Refunds, if approved, are handled only after operational review and may be reduced by network fees, payment charges, or currency loss resulting from the original route.",
    ],
  },
  {
    title: "2. When a Refund May Be Considered",
    paragraphs: [
      "A refund may be considered if Profitnex cannot complete the requested service, receives duplicate payment, identifies a technical processing error, or cancels an order before payout release.",
      "Profitnex may require screenshots, transaction IDs, payment receipts, wallet details, and identity verification before any refund decision is made.",
    ],
  },
  {
    title: "3. Non-Refundable Situations",
    paragraphs: [
      "Refunds will normally be denied when a user submits incorrect wallet addresses, wrong chain details, invalid payout numbers, false information, or requests involving prohibited or suspicious activity.",
      "Losses caused by third-party wallet issues, network congestion, exchange-rate movement after payment, or delays outside Profitnex operational control are also generally non-refundable.",
    ],
  },
  {
    title: "4. Review Timeline",
    paragraphs: [
      "Approved refund cases are processed after internal review and may take additional time depending on payment method, compliance checks, and partner confirmation.",
      "Users should contact support as soon as possible after identifying an issue. Late reporting can reduce the possibility of recovery.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Order Recovery"
      title="Refund Policy"
      intro="This policy describes when Profitnex may review cancellation or refund requests and the conditions that usually prevent reversal."
      updatedAt="March 26, 2026"
      sections={sections}
    />
  );
}
