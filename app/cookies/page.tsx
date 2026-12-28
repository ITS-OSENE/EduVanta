import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "../legal-page";

export const metadata: Metadata = legalMetadata(
  "Cookie Policy",
  "Information about the essential cookies and browser storage used by EduVanta."
);

export default function CookiesPage() {
  return (
    <LegalPage
      eyebrow="A CLEARER BROWSING EXPERIENCE"
      title="Cookie Policy"
      intro="Here is how EduVanta uses cookies and similar browser technologies to keep your account and sign-in working."
      updated="28 DECEMBER 2026"
    >
      <p className="legal-lead">Cookies are small text files stored by your browser. Similar technologies may store or read information on your device. EduVanta aims to use only what is necessary for the website features currently available.</p>

      <section><h2>1. Cookies currently used</h2><p>EduVanta's sign-in is powered by Auth.js and Google. Essential cookies and temporary browser storage may be used to maintain a secure sign-in session and protect the Google sign-in flow. These technologies help the site recognise your authenticated session and prevent sign-in requests from being misused.</p><p>Cookie names and lifetimes may vary depending on whether you are using a secure connection and the authentication provider's current configuration.</p></section>

      <section><h2>2. Optional analytics and advertising</h2><p>At the date of this policy, EduVanta has not integrated advertising cookies or third-party analytics cookies into the website. We do not use cookies to serve behavioural advertising. If optional analytics, personalisation or advertising technologies are added later, this policy will be updated and the required consent choices will be provided before those technologies are activated.</p></section>

      <section><h2>3. Managing cookies</h2><p>You can use your browser settings to view, block or delete cookies. Blocking essential authentication cookies may prevent you from signing in or using account features. Deleting a session cookie may sign you out.</p></section>

      <section><h2>4. Third-party services</h2><p>Google sign-in and the infrastructure providers that support EduVanta may use their own technologies as part of delivering their services. Their handling of information is also governed by their own privacy and cookie notices. EduVanta does not control cookies set directly by third-party websites you visit.</p></section>

      <section><h2>5. Changes to this policy</h2><p>We may update this policy if our use of cookies or similar technologies changes. The latest version will always be published on this page with its update date.</p></section>

      <section><h2>6. Contact</h2><p>For questions about cookies or privacy, contact EduVanta through its published support contact. Our <a href="/privacy">Privacy Policy</a> explains how to make a privacy request.</p></section>
    </LegalPage>
  );
}
