import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "General privacy information for the SOS: COMMUNITY APP website.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      introduction={`This policy provides general information about privacy when you visit the ${site.name} website or contact its administrators. The app and participating services may provide separate privacy notices for their own activities.`}
      sections={[
        {
          title: "Information you provide",
          content: <p>When you contact us or request information, you may choose to provide your name, contact details, organization, and message. Please share only what is needed for your inquiry and avoid including sensitive personal information or emergency reports in website inquiries.</p>,
        },
        {
          title: "How information is used",
          content: <p>Information provided through an inquiry may be used to respond, coordinate a requested demonstration, and communicate about that request. Technical information associated with website visits may be processed by hosting providers to deliver the website, maintain security, and troubleshoot problems.</p>,
        },
        {
          title: "Browser storage and third-party content",
          content: <p>The website uses browser session storage to remember whether its introduction has been shown. Embedded videos and external links may connect you to third-party services, including YouTube. Those services may receive technical information and use cookies or similar technologies under their own privacy policies. You can manage cookies and site storage through your browser settings.</p>,
        },
        {
          title: "Sharing and protection",
          content: <p>Information may be handled by service providers supporting the website or shared where required by applicable law. Avoid sending confidential information through general inquiries. No method of transmitting or storing information online can be guaranteed completely secure.</p>,
        },
        {
          title: "Your choices and questions",
          content: <p>You may choose what information to provide. To ask about personal information you have shared, including access, correction, or deletion where applicable, contact the website administrators through the contact options shown on this website. Requests are subject to applicable requirements and any lawful obligations to retain information.</p>,
        },
        {
          title: "Changes to this policy",
          content: <p>This policy may be updated as the website changes. The current version will be available on this page. Review any separate privacy notice presented when using the app or another service.</p>,
        },
      ]}
    />
  );
}
