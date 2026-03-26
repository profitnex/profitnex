import ContactHeader from "@/components/contact/ContactHeader";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import ContactMap from "@/components/contact/ContactMap";
import SocialLinks from "@/components/contact/SocialLinks";
import SupportHelp from "@/components/contact/SupportHelp";

export default function ContactPage() {
  return (
    <main>
      <ContactHeader />
      <ContactInfo />
      <div className="mx-auto max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <ContactForm />
      </div>
      <ContactMap />
      <SocialLinks />
      <SupportHelp />
    </main>
  );
}
