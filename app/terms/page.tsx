import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "../legal-page";

export const metadata: Metadata = legalMetadata(
  "Terms & Conditions",
  "The terms that apply when you access or use EduVanta learning services."
);

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="THE EDUVANTA AGREEMENT"
      title="Terms & Conditions"
      intro="These terms explain the expectations and responsibilities that apply when you use EduVanta."
      updated="28 DECEMBER 2026"
    >
      <p className="legal-lead">Welcome to EduVanta. By accessing or using our website and learning features, you agree to these Terms & Conditions. If you do not agree, please do not use the service.</p>

      <section><h2>1. About EduVanta</h2><p>EduVanta is an online learning and study-support platform. Its features may include a university-course catalogue, AI-assisted study explanations, generated practice quizzes, timed tests and examinations, student accounts, and membership information. Features may change as the platform develops.</p></section>

      <section><h2>2. Eligibility and accounts</h2><p>You must provide accurate information when creating an account and keep your sign-in details secure. You are responsible for activity carried out through your account. Tell us promptly if you believe your account has been accessed without permission.</p><p>If you are under the age at which you may independently consent to online services or personal-data processing under applicable law, you must use EduVanta with the involvement and permission of a parent or legal guardian where required. Do not create an account by misrepresenting your age.</p></section>

      <section><h2>3. Educational use and AI-generated material</h2><p>EduVanta is intended to support learning, revision and independent study. AI-generated explanations and questions may contain mistakes, omissions, outdated information or ambiguous wording. They are learning aids, not a substitute for official course materials, lecturer guidance, professional advice or independent verification.</p><p>Our course catalogue and AI tools are not necessarily aligned with the syllabus, assessment standards or policies of any particular university. You should check important information against your institution's official materials.</p></section>

      <section><h2>4. Academic integrity and acceptable use</h2><p>You agree to use EduVanta lawfully and responsibly. You must not:</p><ul><li>use the service to cheat, impersonate another student, or misrepresent AI-generated work as your own where that breaches your institution's rules;</li><li>attempt to disrupt, probe, reverse engineer or gain unauthorised access to the website, accounts, databases or services;</li><li>upload content that infringes another person's rights, violates privacy, or is unlawful, abusive or harmful;</li><li>scrape, copy, resell or commercially exploit EduVanta content or services without written permission; or</li><li>interfere with another user's access or use the service to distribute malware, spam or deceptive material.</li></ul></section>

      <section><h2>5. Intellectual property</h2><p>EduVanta and its original branding, design, software and platform materials are owned by or licensed to EduVanta and are protected by applicable intellectual-property laws. You retain rights in content you lawfully submit, while allowing us to process it as needed to provide the feature you requested. You must have permission to submit content belonging to someone else.</p></section>

      <section><h2>6. Membership and payments</h2><p>EduVanta may display membership plans and indicative prices. At the date of this policy, online checkout and payment processing are not connected, and you cannot purchase or be charged for a membership through the membership page. If paid services are introduced, the applicable price, billing frequency, renewal, cancellation, refund and payment-provider terms will be shown before you make a purchase and these terms will be updated.</p></section>

      <section><h2>7. Availability and changes</h2><p>We aim to keep EduVanta available and useful, but we do not promise uninterrupted, error-free or permanently available access. We may update, suspend or discontinue a feature for maintenance, security, operational or product reasons. We may also update these terms; the revised version will be published on this page with a new update date.</p></section>

      <section><h2>8. Suspension or closure</h2><p>We may restrict or suspend access where we reasonably believe these terms have been breached, the service is at risk, or we are required to do so by law. You may stop using EduVanta at any time. Requests to close an account or delete associated personal information can be made through our published privacy contact.</p></section>

      <section><h2>9. Disclaimers and liability</h2><p>To the extent permitted by law, EduVanta is provided on an “as available” basis. We do not guarantee academic results, examination outcomes, uninterrupted availability or that AI-generated content will be accurate or suitable for every purpose. Nothing in these terms excludes a consumer right or liability that cannot lawfully be excluded under applicable law.</p></section>

      <section><h2>10. Governing law</h2><p>These terms are governed by the laws of the Federal Republic of Nigeria, subject to any mandatory consumer-protection rights that apply to you. Disputes will be handled by a court with appropriate jurisdiction.</p></section>

      <section><h2>11. Contact</h2><p>Questions about these terms may be sent to EduVanta using its published support contact. Privacy-related requests are explained in our <a href="/privacy">Privacy Policy</a>.</p></section>
    </LegalPage>
  );
}
