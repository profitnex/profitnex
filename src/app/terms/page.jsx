import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "Terms & Conditions",
  description: "Read the Profitnix terms and conditions for account usage, exchange handling, and platform responsibilities.",
};

const sections = [
  {
    title: "1. Acceptance of Terms",
    paragraphs: [
      "By creating an account, submitting an exchange request, or using any Profitnix service, you agree to follow these terms and all related policies published on the platform.",
      "If you do not agree with these terms, you should not use the website, register an account, or send funds to any Profitnix payment channel.",
    ],
  },
  {
    title: "2. Service Scope",
    paragraphs: [
      "Profitnix provides digital exchange coordination, local payout support, reserve visibility, and related customer service for approved payment and transfer routes.",
      "Availability, processing time, payout limits, and supported methods may change at any time due to liquidity, compliance review, network status, or operational risk.",
    ],
  },
  {
    title: "3. User Responsibilities",
    paragraphs: [
      "You must provide accurate personal information, valid payment details, and transaction references when requested. You are responsible for checking wallet addresses, numbers, chain selections, and account identifiers before confirming an order.",
      "Profitnix may delay or reject a request if submitted information is incomplete, inconsistent, suspicious, or linked to prohibited activity.",
    ],
  },
  {
    title: "4. Compliance and Verification",
    paragraphs: [
      "Profitnix may request identity verification, proof of payment, source-of-funds information, screenshots, or additional documentation before processing or releasing a transaction.",
      "Failure to complete compliance checks within a reasonable time may result in cancellation, delay, account restriction, or permanent refusal of service.",
    ],
  },
  {
    title: "5. Pricing, Fees, and Timing",
    paragraphs: [
      "Displayed rates, reserve figures, and estimated processing windows are indicative unless a rate is explicitly locked by the platform for a limited period.",
      "Profitnix may apply service charges, network costs, or manual handling adjustments where necessary. Delays caused by third-party providers, blockchain congestion, or payment review do not create liability for consequential loss.",
    ],
  },
  {
    title: "6. Prohibited Use and Account Action",
    paragraphs: [
      "You may not use Profitnix for fraud, money laundering, sanctions evasion, unauthorized payment activity, chargeback abuse, stolen account access, or any unlawful commercial purpose.",
      "Profitnix reserves the right to suspend accounts, refuse transactions, hold disputed funds for review, or cooperate with lawful requests from regulators, payment partners, or law-enforcement authorities.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Platform Rules"
      title="Terms & Conditions"
      intro="These terms explain how Profitnix  accounts, exchange requests, payout handling, and customer responsibilities are managed across the platform."
      updatedAt="March 26, 2026"
      sections={sections}
    />
  );
}
