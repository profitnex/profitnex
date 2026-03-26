import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "Privacy Policy",
  description: "Review how Profitnix collects, uses, stores, and protects customer information.",
};

const sections = [
  {
    title: "1. Information We Collect",
    paragraphs: [
      "Profitnix may collect your name, email address, phone number, login credentials, support messages, transaction references, verification documents, device data, and activity logs needed to operate the service.",
      "Additional records may be requested when an order requires fraud checks, payment review, legal compliance, or dispute resolution.",
    ],
  },
  {
    title: "2. How We Use Information",
    paragraphs: [
      "We use collected information to create and manage accounts, process exchange requests, provide customer support, prevent abuse, verify transactions, and improve platform operations.",
      "Your information may also be used for compliance checks, service notifications, password recovery, internal reporting, and enforcement of our policies.",
    ],
  },
  {
    title: "3. Sharing and Disclosure",
    paragraphs: [
      "Profitnix does not sell personal data. Information may be shared with payment partners, service providers, hosting vendors, verification tools, or legal authorities only when needed for platform delivery, fraud review, or lawful compliance.",
      "Where disclosure is required, we aim to limit shared data to the minimum necessary for the specific operational or legal purpose.",
    ],
  },
  {
    title: "4. Storage and Security",
    paragraphs: [
      "We apply reasonable technical and organizational measures to protect stored data, including access restriction, authentication controls, and monitoring of account activity.",
      "No online system can guarantee absolute security. Users are responsible for protecting their passwords, devices, recovery access, and payment credentials.",
    ],
  },
  {
    title: "5. Data Retention and User Rights",
    paragraphs: [
      "Profitnix may retain account and transaction records for as long as needed to deliver services, resolve disputes, maintain audit trails, and satisfy legal or financial obligations.",
      "You may contact our support team to request correction of inaccurate information or to ask questions about stored account data, subject to lawful retention requirements.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Data Protection"
      title="Privacy Policy"
      intro="This policy explains what information Profitnix collects, why it is used, and how customer data is protected across account and transaction workflows."
      updatedAt="March 26, 2026"
      sections={sections}
    />
  );
}
