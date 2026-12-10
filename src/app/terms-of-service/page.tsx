import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "General terms for using the SOS: COMMUNITY APP website.",
};

export default function TermsOfServicePage() {
  return (
    <LegalPage
      title="Terms of Service"
      introduction={`These terms describe the general conditions for using the ${site.name} website. By using this website, you agree to these terms. Use of the app or participating services may be subject to separate terms presented by their administrators.`}
      sections={[
        {
          title: "Purpose of this website",
          content: <p>This website provides general information about the platform, its features, and related materials. Descriptions and demonstrations are informational. They do not guarantee service availability, coverage, acceptance of a report, or a particular response time.</p>,
        },
        {
          title: "Emergency assistance",
          content: <p>{site.disclaimer.full} Website inquiries and demonstration requests should not be used to report an emergency.</p>,
        },
        {
          title: "Responsible use",
          content: <p>Use this website lawfully and respectfully. Do not submit false or misleading information, impersonate another person, upload harmful content, attempt unauthorized access, or interfere with the website. Provide only information you are authorized to share.</p>,
        },
        {
          title: "Website content and external services",
          content: <p>Website text, branding, images, and other materials belong to their respective owners. Using this website does not transfer ownership or grant permission to misuse those materials. External links and embedded content are provided for convenience and are governed by the relevant provider’s terms and policies.</p>,
        },
        {
          title: "Availability and limitations",
          content: <p>We aim to keep information useful and current, but the website may contain errors or be temporarily unavailable. Content and features may change. To the extent permitted by applicable law, the website is provided as available without guarantees of uninterrupted access or complete accuracy. Nothing in these terms limits rights or responsibilities that cannot lawfully be excluded.</p>,
        },
        {
          title: "Privacy",
          content: <p>Read our <Link href={site.legal.privacyUrl} className="text-text-dark underline underline-offset-4">Privacy Policy</Link> for general information about website inquiries, browser storage, and third-party content.</p>,
        },
        {
          title: "Changes and questions",
          content: <p>These terms may be updated as the website evolves. The current version will be posted on this page. For questions about the website or these terms, use the contact options shown on this website.</p>,
        },
      ]}
    />
  );
}
