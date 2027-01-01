import { ArrowRight } from "lucide-react"
import type { PublicPage } from "../data"
import { InstagramIcon, LinkedInIcon, Logo } from "./Brand"

const links: { id: PublicPage; label: string }[] = [
  { id: "home", label: "Our chapter" },
  { id: "recruitment", label: "Recruitment" },
  { id: "brothers", label: "Executive board" },
  { id: "events", label: "Events" },
  { id: "contact", label: "Contact" },
]

export function Footer({ setPage }: { setPage: (p: PublicPage) => void }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light onClick={() => setPage("home")} />
          <p>
            A pre-law fraternity built on service, scholarship, and enduring
            brotherhood.
          </p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <span className="footer-label">Explore</span>
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => setPage(link.id)}
            >
              {link.label}
            </button>
          ))}
        </nav>
        <div>
          <span className="footer-label">Get in touch</span>
          <a className="footer-email" href="mailto:kapipurdue@gmail.com">
            kapipurdue@gmail.com <ArrowRight size={18} aria-hidden="true" />
          </a>
          <span className="footer-place">West Lafayette, Indiana</span>
          <div className="footer-socials">
            <a
              href="https://www.instagram.com/purduekapi/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="KAPi Purdue on Instagram"
            >
              <InstagramIcon size={16} /> Instagram
            </a>
            <a
              href="https://www.linkedin.com/company/purduekapi/home/?viewAsMember=true"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="KAPi Purdue on LinkedIn"
            >
              <LinkedInIcon size={16} /> LinkedIn
            </a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Kappa Alpha Pi — Purdue University</span>
        <span>Pre-law fraternity · West Lafayette, Indiana</span>
      </div>
    </footer>
  )
}
