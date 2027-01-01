import { ArrowRight, Mail, MapPin } from "lucide-react"
import { InstagramIcon, LinkedInIcon } from "../components/Brand"

export function Contact() {
  return (
    <main className="page-main">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Start a conversation</span>
          <h1>
            We&apos;d love to <em>hear from you.</em>
          </h1>
          <p>
            Interested in an event, partnership, or learning more about Kappa
            Alpha Pi? Reach out to our chapter.
          </p>
        </div>
      </section>
      <section className="contact-layout">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-cell">
              <Mail size={25} aria-hidden="true" />
              <span className="eyebrow plain">General inquiries</span>
              <a className="contact-big" href="mailto:kapipurdue@gmail.com">
                kapipurdue@gmail.com
              </a>
              <p>Recruitment, event, and partnership questions are welcome.</p>
              <a
                className="button"
                href="mailto:kapipurdue@gmail.com?subject=KAPi%20Purdue%20inquiry"
              >
                Email the chapter <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="contact-cell">
              <MapPin size={25} aria-hidden="true" />
              <span className="eyebrow plain">Our campus</span>
              <strong className="contact-big">Purdue University</strong>
              <p>West Lafayette, Indiana</p>
            </div>
            <div className="contact-cell">
              <InstagramIcon size={25} />
              <span className="eyebrow plain">Follow the chapter</span>
              <a
                className="contact-big"
                href="https://www.instagram.com/purduekapi/"
                target="_blank"
                rel="noopener noreferrer"
              >
                @purduekapi
              </a>
              <a
                className="contact-social-link"
                href="https://www.linkedin.com/company/purduekapi/home/?viewAsMember=true"
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkedInIcon size={15} /> KAPi Purdue on LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
