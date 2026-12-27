import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../site-footer";
import SiteHeader from "../site-header";
import MembershipPlan from "./membership-plan";

const currencyNames = new Intl.DisplayNames(["en"], { type: "currency" });
const currencies = Intl.supportedValuesOf("currency")
  .map((code) => ({ code, name: currencyNames.of(code) ?? code }))
  .sort((first, second) => first.name.localeCompare(second.name, "en"));

export const metadata: Metadata = {
  title: "Membership | EduVanta",
  description: "Explore EduVanta Premium monthly membership and student learning features.",
};

export default function MembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ currency?: string | string[] }>;
}) {
  return (
    <>
      <SiteHeader activePage="membership" />
      <main className="membership-page">
        <section className="membership-hero section-wrap">
          <p className="eyebrow"><span className="eyebrow-dot" /> EDUVANTA MEMBERSHIP</p>
          <h1>
            Go further with
            <br />
            <span>Premium learning.</span>
          </h1>
          <p>
            Unlock more ways to learn with advanced university courses,
            unlimited practice, and a personal AI study helper.
          </p>
        </section>

        <section className="membership-offer-section section-wrap" aria-labelledby="membership-title">
          <div className="membership-offer-copy">
            <p className="eyebrow">ONE MONTHLY MEMBERSHIP</p>
            <h2 id="membership-title">More support for every step.</h2>
            <p>
              Build your skills at your own pace and get the tools to keep
              progressing through your studies.
            </p>
            <ul className="membership-benefit-list">
              <li><span aria-hidden="true">✓</span> Advanced university courses</li>
              <li><span aria-hidden="true">✓</span> Unlimited AI course helper</li>
              <li><span aria-hidden="true">✓</span> Unlimited quizzes and practice tests</li>
              <li><span aria-hidden="true">✓</span> Study plans and progress analytics</li>
              <li><span aria-hidden="true">✓</span> Completion certificates</li>
            </ul>
          </div>
          <MembershipPlan currencies={currencies} searchParams={searchParams} />
        </section>

        <section className="membership-back-link section-wrap">
          <p>Want to explore first?</p>
          <Link href="/courses">Browse all courses <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
