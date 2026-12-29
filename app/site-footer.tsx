import Image from "next/image";
import Link from "next/link";
import graduation from "../graduation.png";

const footerSections = [
  {
    title: "Discover",
    label: "Discover EduVanta",
    links: [
      { href: "/courses", label: "Course catalogue" },
      { href: "/membership", label: "Premium membership" },
    ],
  },
  {
    title: "Your study",
    label: "Your study space",
    links: [
      { href: "/practice", label: "Practice and tests" },
      { href: "/notes", label: "My Notes" },
      { href: "/account", label: "Student account" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "EduVanta",
    label: "About EduVanta",
    links: [
      { href: "/about", label: "Our approach" },
      { href: "/#top", label: "Back to homepage" },
    ],
  },
  {
    title: "Legal",
    label: "Legal information",
    links: [
      { href: "/terms", label: "Terms & Conditions" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/cookies", label: "Cookie Policy" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block">
          <Link className="brand footer-brand" href="/#top" aria-label="EduVanta home">
            <Image src={graduation} alt="" width={42} height={42} className="brand-mark" />
            <span>Edu<span className="brand-accent">Vanta</span><span className="brand-period">.</span></span>
          </Link>
          <p className="footer-tagline">LEARN. GROW. EXCEL.</p>
          <p>
            A considered space for university learning. Explore new subjects,
            strengthen your understanding, and make every study session count.
          </p>
        </div>
        {footerSections.map((section) => (
          <nav aria-label={section.label} className="footer-links" key={section.title}>
            <h2 className="footer-heading">{section.title}</h2>
            <ul>
              {section.links.map((link) => (
                <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="footer-bottom">
        <span className="footer-copyright">© 2026 EduVanta. All rights reserved.</span>
        <span>Learn. Grow. Excel.</span>
      </div>
    </footer>
  );
}
