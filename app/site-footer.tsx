import Image from "next/image";
import Link from "next/link";
import graduation from "../graduation.png";

const footerSections = [
  {
    title: "Explore",
    label: "Explore EduVanta",
    links: [
      { href: "/courses", label: "Courses" },
      { href: "/practice", label: "Quizzes and tests" },
      { href: "/membership", label: "Membership" },
    ],
  },
  {
    title: "More",
    label: "More about EduVanta",
    links: [
      { href: "/about", label: "About us" },
      { href: "/login", label: "Sign in" },
      {
        href: "https://github.com/ITS-OSENE/EduVanta",
        label: "GitHub repository",
        external: true,
      },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block">
          <Link className="brand footer-brand" href="/#top" aria-label="EduVanta home">
            <Image
              src={graduation}
              alt=""
              width={38}
              height={38}
              className="brand-mark"
            />
            <span>
              Edu<span className="brand-accent">Vanta</span>
              <span className="brand-period">.</span>
            </span>
          </Link>
          <p>Clearer concepts. Confident learning.</p>
        </div>
        {footerSections.map((section) => (
          <nav
            aria-label={section.label}
            className="footer-links"
            key={section.title}
          >
            <h2 className="footer-heading">{section.title}</h2>
            <ul>
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noreferrer" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="footer-bottom">
        <span className="footer-copyright">© EduVanta</span>
        <span>Learn something wonderful.</span>
      </div>
    </footer>
  );
}
