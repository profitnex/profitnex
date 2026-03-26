import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "AML & KYC Policy",
  description: "Understand Profitnex anti-money laundering and customer verification requirements.",
};

const sections = [
  {
    title: "1. Compliance Commitment",
    paragraphs: [
      "Profitnex maintains anti-money laundering and customer verification controls to reduce fraud risk, prevent misuse of payment channels, and support lawful platform operation.",
      "Every user and transaction may be reviewed according to internal risk criteria, payment route sensitivity, transaction size, behavior patterns, and available documentation.",
    ],
  },
  {
    title: "2. Verification Requirements",
    paragraphs: [
      "Users may be asked to provide government-issued identification, selfies, proof of payment, account ownership confirmation, source-of-funds explanations, or any other document reasonably required for verification.",
      "Enhanced review may apply to high-value transfers, inconsistent account behavior, repeated payment reversals, or unusual route combinations.",
    ],
  },
  {
    title: "3. Restricted Activity",
    paragraphs: [
      "Profitnex does not permit transactions connected to fraud, impersonation, sanctions breaches, stolen funds, terrorism financing, darknet activity, chargeback abuse, or illegal commercial conduct.",
      "If suspicious activity is detected, Profitnex may freeze processing, request additional documents, reject the order, or permanently block platform access.",
    ],
  },
  {
    title: "4. Reporting and Cooperation",
    paragraphs: [
      "Profitnex may preserve records, document risk events, and cooperate with lawful requests from banks, payment providers, regulators, or investigative authorities where required.",
      "Users who fail to complete a requested compliance review may lose access to pending services until the review is resolved.",
    ],
  },
];

export default function AmlKycPolicyPage() {
  return (
    <LegalPage
      eyebrow="Compliance Policy"
      title="AML & KYC Policy"
      intro="Profitnex may verify identity, payment ownership, and transaction legitimacy before processing or releasing funds."
      updatedAt="March 26, 2026"
      sections={sections}
    />
  );
}
