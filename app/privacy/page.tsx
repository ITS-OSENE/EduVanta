import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "../legal-page";

export const metadata: Metadata = legalMetadata(
  "Privacy Policy",
  "How EduVanta collects, uses, stores and protects personal information."
);

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="YOUR INFORMATION, TREATED WITH CARE"
      title="Privacy Policy"
      intro="This notice explains what information EduVanta handles, why it is used, and the choices and rights available to you."
      updated="28 DECEMBER 2026"
    >
      <p className="legal-lead">EduVanta respects your privacy. This policy applies when you visit the website, create or use an account, or use learning features. It is intended to explain our practices in line with applicable Nigerian data-protection law, including the Nigeria Data Protection Act 2023.</p>

      <section><h2>1. Who is responsible for your information?</h2><p>EduVanta operates this learning platform and is responsible for deciding why and how personal information is used for the services described here. Privacy enquiries and requests should be directed to: <strong>[Add EduVanta's official privacy contact email before public launch]</strong>.</p></section>

      <section><h2>2. Information we collect</h2><ul><li><strong>Account information:</strong> name, email address and profile image made available through Google sign-in.</li><li><strong>Sign-in and security records:</strong> Google account identifiers and authentication information needed to connect your account, plus session identifiers and expiry information used to keep you signed in.</li><li><strong>Study requests:</strong> the course selected, questions and instructions you submit to the AI study helper, and the material or attachments you choose to provide.</li><li><strong>Technical information:</strong> basic request, device and diagnostic information that may be processed by our hosting, database and security providers to operate and protect the website.</li></ul><p>Please avoid including sensitive personal information about yourself or another person in study prompts or uploaded materials unless it is genuinely necessary and you are authorised to share it.</p></section>

      <section><h2>3. How we use information</h2><p>We use information to create and secure student accounts, provide sign-in, respond to study-helper requests, generate practice questions, maintain the service, troubleshoot errors, prevent misuse, and meet legal obligations. We do not sell personal information.</p></section>

      <section><h2>4. AI study tools and service providers</h2><p>When you use an AI study feature, the text and any attachments you submit are sent to OpenAI's API to generate a response or assessment questions. EduVanta does not provide a saved chat-history feature at this time. The service also relies on Google for sign-in, Vercel for hosting and deployment, and Neon for its PostgreSQL database. These providers process information as needed to provide their services and under their own applicable terms and privacy documentation.</p><p>Some providers may process information outside Nigeria. Where an international transfer is involved, EduVanta should use a transfer mechanism and safeguards required by applicable data-protection law.</p></section>

      <section><h2>5. Payments</h2><p>Membership prices may be displayed, but checkout and payment processing are not currently connected. EduVanta does not currently collect card details or charge users through the membership page. If payment processing is introduced, this policy will be updated to identify the payment provider and explain the relevant data use before payments begin.</p></section>

      <section><h2>6. Cookies and similar technologies</h2><p>EduVanta uses essential browser storage and cookies needed for authentication, account security and the sign-in process. We do not currently integrate advertising cookies or third-party analytics cookies into the website. Read the <a href="/cookies">Cookie Policy</a> for more detail. If optional tracking technologies are introduced, we will provide the choices and notice required by applicable law before using them.</p></section>

      <section><h2>7. How long information is kept</h2><p>We keep account and authentication information for as long as needed to operate your account, maintain security and meet legal obligations. Session information is kept according to its expiry. Study prompts and attachments are processed to provide the requested response and are not saved as a chat history by EduVanta. Some limited technical or security logs may be retained by service providers for their operational and security purposes.</p><p>When information is no longer needed, it should be securely deleted or de-identified, subject to lawful retention requirements.</p></section>

      <section><h2>8. Security</h2><p>We use service providers and technical measures intended to protect information. No website, database or internet transmission can be guaranteed completely secure. Keep your Google account secure and contact EduVanta if you suspect unauthorised access.</p></section>

      <section><h2>9. Your privacy rights</h2><p>Depending on the circumstances and applicable law, you may have the right to request access to your information, correct inaccurate information, request deletion, object to or restrict certain processing, receive a portable copy, or withdraw consent where processing relies on consent. You may also lodge a complaint with the Nigeria Data Protection Commission. We may need to verify your identity before acting on a request.</p></section>

      <section><h2>10. Children and young people</h2><p>EduVanta is designed as a learning platform. Where a user is a child under applicable law, we will only process the child's personal information on a lawful basis and obtain parent or legal-guardian authorisation where required. Parents or guardians may contact EduVanta to raise a concern or make a request concerning a child's information.</p></section>

      <section><h2>11. Changes to this policy</h2><p>We may update this policy when the service, providers or legal requirements change. The latest version and its effective date will be published on this page.</p></section>

      <section><h2>12. Contact and complaints</h2><p>For privacy questions or to exercise a data-protection right, contact: <strong>[Add EduVanta's official privacy contact email before public launch]</strong>. If you are not satisfied with our response, you may contact the Nigeria Data Protection Commission.</p></section>
    </LegalPage>
  );
}
