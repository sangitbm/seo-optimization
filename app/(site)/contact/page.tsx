import { createMetadata } from "@/lib/metadata";
import { siteSettings } from "@/lib/site-settings";
import { ContactForm } from "@/components/contact-form";

export const metadata = createMetadata({
  title: "Contact Us",
  description: `Get in touch with the ${siteSettings.siteName} team for support, feedback, or inquiries.`,
  slug: "contact",
});

export default function ContactPage() {
  const { contactEmail, contactForm } = siteSettings;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="prose prose-stone prose-a:text-brand dark:prose-invert max-w-none">
        <h1 className="mb-6 text-4xl font-bold tracking-tight">Contact Us</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          We&apos;d love to hear from you. Whether you have a question, feature request, or just want to say hi, feel free to reach out.
        </p>

        <h2>Get in Touch</h2>
        {contactForm.enabled ? (
          <p>
            Send us a message with the form below
            {contactEmail && (
              <>
                {" "}or email us at{" "}
                <a href={`mailto:${contactEmail}`}>
                  <strong>{contactEmail}</strong>
                </a>
              </>
            )}
            .
          </p>
        ) : (
          contactEmail && (
            <p>
              You can reach our team via email at{" "}
              <a href={`mailto:${contactEmail}`}>
                <strong>{contactEmail}</strong>
              </a>
              .
            </p>
          )
        )}
      </div>

      {contactForm.enabled && (
        <div className="my-10 rounded-2xl border bg-card p-6 sm:p-8">
          <ContactForm fallbackEmail={contactEmail} />
        </div>
      )}

      <div className="prose prose-stone prose-a:text-brand dark:prose-invert max-w-none">
        <h2>Support FAQ</h2>
        <ul>
          <li><strong>How much do the tools cost?</strong> They are 100% free forever.</li>
          <li><strong>Do I need an account?</strong> No sign-up is required to use any of our tools.</li>
          <li><strong>Can I suggest a new tool?</strong> Absolutely! Send us a message with your ideas.</li>
        </ul>
      </div>
    </div>
  );
}
